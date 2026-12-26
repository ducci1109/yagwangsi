#!/bin/bash
# src 폴더의 파일을 순서대로 합쳐 index.html을 만든다
cd "$(dirname "$0")" || exit 1
cat src/00-page.html src/[1-9]*.js > index.html
echo "index.html 완성"
