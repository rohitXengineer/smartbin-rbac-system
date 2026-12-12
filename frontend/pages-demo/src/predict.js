import * as ort from "onnxruntime-web/wasm"
const labels=["Cardboard","Glass","Metal","Paper","Plastic","Trash"]
const base=new URL(import.meta.env.BASE_URL, location.origin).href
ort.env.wasm.numThreads=1
ort.env.wasm.wasmPaths=base
let model
async function load(){
  if(!model)model=ort.InferenceSession.create(base+"waste.onnx",{executionProviders:["wasm"]})
    .catch(error=>{model=undefined;throw error})
  const session=await model
  window.modelReady=true
  return session
}
export async function predict(file){
  if(!file || file.size>10485760) throw Error("Choose a photo up to 10 MB.")
  const image=new Image()
  const url=URL.createObjectURL(file)
  const canvas=document.createElement("canvas")
  canvas.width=canvas.height=224
  const ctx=canvas.getContext("2d")
  try{
    image.src=url
    await image.decode()
    if(image.naturalWidth*image.naturalHeight>16000000)throw Error("Choose a smaller photo.")
    ctx.drawImage(image,0,0,224,224)
  }finally{URL.revokeObjectURL(url)}
  const pixels=ctx.getImageData(0,0,224,224).data
  const size=224*224
  const input=new Float32Array(size*3)
  for(let c=0;c<3;c++)for(let i=0;i<size;i++)
    input[c*size+i]=(pixels[i*4+c]/255-[.485,.456,.406][c])/[.229,.224,.225][c]
  const session=await load()
  const {scores}=await session.run({image:new ort.Tensor("float32",input,[1,3,224,224])})
  const confidence=Math.max(...scores.data)
  return {waste_type:labels[scores.data.indexOf(confidence)],confidence,
    waste_info:{disposal:"Model estimate only. Verify local sorting rules.",tips:[]}}
}
