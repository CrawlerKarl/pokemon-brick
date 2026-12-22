#!/bin/bash
# strip.sh name "<setup js>" "secs" [WxH]  -> /tmp/fs/name.jpg, frames side by side
cd "$(dirname "$0")/.."; rm -f /tmp/fs/$1-*.jpg /tmp/fs/$1.jpg; node tools/peek.js /tmp/fs/$1.jpg "$2" ${4:-412x860} "$3" || exit 1
n=$(ls /tmp/fs/$1-*.jpg 2>/dev/null | wc -l); [ $n -gt 1 ] && ffmpeg -v error -y $(ls /tmp/fs/$1-*.jpg | sort -V | sed 's/^/-i /') -filter_complex hstack=$n /tmp/fs/$1.jpg
