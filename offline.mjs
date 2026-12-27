import {stripTypeScriptTypes} from 'node:module'
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
const read=name=>readFileSync(name,'utf8')
const js=['wishes','lettering','bloom','fireworks','storyShader','engine','native','experience','performance','player'].map(file=>stripTypeScriptTypes(read('src/'+file+'.ts').replace(/^import .*$/gm,'').replace(/^export /gm,''))).join('\n')
const html=read('index.html').split('<body>')[0]+'<body><style>'+read('src/style.css')+read('src/story.css')+'</style><main>'+read('src/view.html')+'</main><script>'+js+'\nmount(document.querySelector("main"),nativeRenderer)</script></body></html>'
const track='public/audio/serpentine.mp3'
const audio=existsSync(track)?'<script type="application/octet-stream" id="track">'+readFileSync(track).toString('base64')+'</script>':''
for(const name of ['Serpentine.html','Happy Birthday Chiroll.html'])writeFileSync(name,html.replace('<body>','<body>'+audio))
