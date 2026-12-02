#!/bin/bash
# sheet.sh <stills_dir> <out.png> : tile stills (sorted by time) 6 per row
d=$1; o=$2; tmp=$(mktemp -d); i=0
for f in $(ls $d/t_*.png | sed 's/.*t_//; s/\.png$//' | sort -g); do cp "$d/t_$f.png" $tmp/$(printf %03d $i).png; i=$((i+1)); done
rows=$(( (i+5)/6 ))
ffmpeg -y -v error -i $tmp/%03d.png -vf "scale=240:-1,tile=6x$rows" -frames:v 1 $o; rm -rf $tmp
