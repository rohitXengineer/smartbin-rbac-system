"""Run with Kaggle garbage-classification v1 zip and torchvision's official MobileNet V3 Small weights."""
from pathlib import Path
import io, json, hashlib, zipfile, sys
import torch
from torchvision.models import mobilenet_v3_small
from torchvision.transforms import Compose, Resize, CenterCrop, ToTensor, Normalize
from PIL import Image,ImageOps
from sklearn.metrics import classification_report,confusion_matrix
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedGroupKFold
import numpy as np

def checked(file, digest):
    assert hashlib.sha256(Path(file).read_bytes()).hexdigest()==digest
    return file

torch.manual_seed(42)
torch.set_num_threads(4)
labels=['Cardboard','Glass','Metal','Paper','Plastic','Trash']
device='cuda' if torch.cuda.is_available() else 'cpu'
net=mobilenet_v3_small()
net.load_state_dict(torch.load(checked(sys.argv[2],'047dcff4addef86ea5bc2eff13c9614dc11f47ab1160d0a71a25e7db994f4e1f'),map_location='cpu',weights_only=True))
net.classifier=torch.nn.Identity()
net.eval().to(device)
transform=Compose([Resize((224,224)),ToTensor(),Normalize([.485,.456,.406],[.229,.224,.225])])
features=[]; targets=[]; groups=[]; batch=[]
with zipfile.ZipFile(checked(sys.argv[1],'a7f45000bd48ab3c3b4b9beccce37d5df1c68e4540edcc0012427d8315b7951d')) as z, torch.inference_mode():
    for name in sorted(z.namelist()):
        if not name.lower().endswith(('.jpg','.png','.jpeg')):continue
        img=ImageOps.exif_transpose(Image.open(io.BytesIO(z.read(name)))).convert('RGB')
        a=np.asarray(img.convert('L').resize((9,8)))
        groups.append(np.packbits(a[:,:-1]>a[:,1:]).tobytes().hex())
        targets.append(labels.index(name.split('/')[-2].title()))
        batch.append(transform(img))
        if len(batch)==32:
            features.append(net(torch.stack(batch).to(device)).cpu().numpy())
            batch=[]
    if batch:features.append(net(torch.stack(batch).to(device)).cpu().numpy())
X=np.concatenate(features); y=np.array(targets)
train,test=next(StratifiedGroupKFold(5,shuffle=True,random_state=42).split(X,y,groups))
assert not set(np.array(groups)[train]) & set(np.array(groups)[test])
clf=LogisticRegression(C=.1,max_iter=1500,class_weight='balanced').fit(X[train],y[train])
pred=clf.predict(X[test])
report=dict(labels=labels,train=len(train),test=len(test),metrics=classification_report(y[test],pred,target_names=labels,output_dict=True),confusion_matrix=confusion_matrix(y[test],pred).tolist())
out=Path(sys.argv[3]);out.mkdir(parents=True,exist_ok=True)
(out/'evaluation.json').write_text(json.dumps(report,indent=2))
print(report['metrics']['accuracy'],flush=True)
layer=torch.nn.Linear(X.shape[1],len(labels))
layer.load_state_dict(dict(weight=torch.tensor(clf.coef_,dtype=torch.float32),bias=torch.tensor(clf.intercept_,dtype=torch.float32)))
model=torch.nn.Sequential(net.cpu(),layer,torch.nn.Softmax(1)).eval()
sample=transform(img).unsqueeze(0)
torch.jit.trace(model,sample).save(str(out/'waste.pt'))
torch.onnx.export(model,sample,str(out/'waste.onnx'),input_names=['image'],output_names=['scores'],opset_version=17,dynamo=False)
import onnxruntime as ort
scores=ort.InferenceSession(str(out/'waste.onnx'),providers=['CPUExecutionProvider']).run(None,{'image':sample.numpy()})[0]
np.testing.assert_allclose(scores,model(sample).detach().numpy(),atol=1e-4)
print("Verified",labels[scores.argmax()],flush=True)
