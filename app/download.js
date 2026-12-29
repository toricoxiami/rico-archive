function download(url,name){const a=document.createElement('a');a.href=url;a.download=name;a.click()}
export function json(data,name){const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));download(url,name+'.json');setTimeout(()=>URL.revokeObjectURL(url),3000)}
