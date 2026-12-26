#!/bin/bash
cd "$(dirname "$0")"
if ! command -v node >/dev/null; then echo "Node.js가 없어요. 설치 페이지를 열게요."; open https://nodejs.org; exit 1; fi
(sleep 1; open http://localhost:3000) &
node server.js
