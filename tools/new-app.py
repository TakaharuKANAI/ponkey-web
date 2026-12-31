#!/usr/bin/env python3
"""play.js を使うアプリの HTML を組み立てる: 先頭部分は全アプリ同じなのでここで付ける。
使い方: python3 tools/new-app.py ファイル名 タイトル 色(theme) [game] < 中身(style/script)  →  ファイル名.html
4つめに game と書くと、マス目のないゲームの土台 game.js も読む"""
import sys,os
f,title,col=sys.argv[1:4]
# 前からあるアプリを上書きしない (2026-12-31 に POCKET を消して公開してしまった)
if os.path.exists(f+'.html'):sys.exit(f'{f}.html はもうある。別の名前にする')
open(f+'.html','w',encoding='utf8').write(f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<title>{title}</title>
<meta name="theme-color" content="#{col}">
<link rel="manifest" href="manifest.json">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="{title}">
<link rel="apple-touch-icon" href="icon-180.png">
<link rel="icon" type="image/png" href="icon-192.png">
<link rel="stylesheet" href="play.css">
<script>if('serviceWorker'in navigator&&!/[?&]mute/.test(location.search))addEventListener('load',function(){{navigator.serviceWorker.register('sw.js').catch(function(){{}})}});</script>
</head>
<body>
<script src="ponkey.js"></script>
<script src="play.js"></script>
'''+('<script src="game.js"></script>\n' if len(sys.argv)>4 else '')+sys.stdin.read().strip()+'\n</body>\n</html>\n')
