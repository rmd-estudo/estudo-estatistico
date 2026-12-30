o=$1; mkdir -p pronto
for g in ${G:-leilao:L impostor:I cidade:C}; do n=${g%%:*}; l=${g##*:}; rm -f l.txt; for i in 01 02 03 04 05 06 07 08 09 10; do echo "file 'cenas/$l$i-$o.mp4'" >> l.txt; done
ffmpeg -v error -y -f concat -safe 0 -i l.txt -c copy v-$n-$o.mp4
ffmpeg -v error -y -i v-$n-$o.mp4 -i som-$n.wav -map 0:v -map 1:a -c:v copy -af loudnorm=I=-15:TP=-1.5 -ar 48000 -c:a aac -b:a 160k -movflags +faststart pronto/$n-$o.mp4
S=$([ $o = pe ] && echo 720:1280 || echo 1280:720)
ffmpeg -v error -y -i pronto/$n-$o.mp4 -vf scale=$S:flags=lanczos -c:v libx264 -crf 25 -preset medium -pix_fmt yuv420p -c:a aac -b:a 112k -movflags +faststart ../estudo-estatistico/$n/video/como-jogar-$o.mp4
ffmpeg -v error -y -ss 2.2 -i pronto/$n-$o.mp4 -frames:v 1 -vf scale=$S -q:v 4 ../estudo-estatistico/$n/video/como-jogar-$o.jpg
for f in pronto/$n-$o.mp4 ../estudo-estatistico/$n/video/como-jogar-$o.mp4; do echo $f $(du -m $f | cut -f1)MB v=$(ffprobe -v error -select_streams v -show_entries stream=duration,width,height,nb_frames -of csv=p=0 $f) a=$(ffprobe -v error -select_streams a -show_entries stream=duration -of csv=p=0 $f); done; done
