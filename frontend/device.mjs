import {copyFileSync} from 'node:fs'
for(const ext of ['mjs','wasm']){
 const name='ort-wasm-simd-threaded.'+ext
 copyFileSync('node_modules/onnxruntime-web/dist/'+name,'pages-demo/public/'+name)
}
copyFileSync('../backend/model/waste.onnx','pages-demo/public/waste.onnx')
