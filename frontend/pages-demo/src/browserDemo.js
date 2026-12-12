import axios from "axios"
let scans=[]
const realFetch=window.fetch.bind(window)
window.fetch=(url,init)=>String(url).includes("/api/status") ? Promise.resolve(Response.json({model:{loaded:!!window.modelReady,status:window.modelReady?"active":"idle"},performance:{totalRequests:scans.length,uptime:"Local"}})):realFetch(url,init)
axios.defaults.adapter=async config=>{
 let data={scans}
 if(config.url.includes("/detect")){
   const {predict}=await import('./predict.js')
   const result=await predict(config.data.get("file"))
   data={...result,timestamp:new Date().toISOString(),id:scans.length+1}
   scans.unshift(data)
   if(scans.length>100) scans.pop()
 } else if(config.url.includes("statistics")){
   const counts={}
   for(const row of scans) counts[row.waste_type]=(counts[row.waste_type]||0)+1
   data={total_scans:scans.length,recycling_rate:0,waste_type_distribution:Object.entries(counts).map(([_id,count])=>({_id,count}))}
 }
 return {data:{success:true,data},status:200,statusText:"OK",headers:{},config}
}
