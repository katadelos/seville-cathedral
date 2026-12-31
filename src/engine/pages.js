export function requestPrecinct(compact,gpu){
  const reader=new Worker(new URL('./reader.js',import.meta.url),{type:'module'})
  const requests=new Map()
  function read(name){
    return new Promise((resolve,reject)=>{
      requests.set(name,{resolve,reject})
      reader.postMessage({name,compact})
    })
  }
  reader.onmessage=({data:{name,plan,error}})=>{
    const task=requests.get(name)
    requests.delete(name)
    if(error)task.reject(Error(error))
    else task.resolve(plan)
  }
  reader.onerror=event=>{
    for(const task of requests.values())task.reject(Error(event.message))
    requests.clear()
  }
  const delayed=compact&&!gpu
  const plans=Promise.all([read('shell'),compact&&read('gardens'),!delayed&&read('interior')])
  return {plans,reader,delayed,read}
}
