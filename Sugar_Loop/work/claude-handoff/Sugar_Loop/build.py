from pathlib import Path
root = Path(__file__).resolve().parent
src = root / 'src'
html = (src / 'index.html').read_text(encoding='utf-8')
html = html.replace('<link rel="stylesheet" href="style.css">', '<style>' + (src / 'style.css').read_text(encoding='utf-8') + '</style>')
html = html.replace('<script src="candy-art.js"></script>', '<script>' + (src / 'candy-art.js').read_text(encoding='utf-8') + '</script>')
html = html.replace('<script src="game.js"></script>', '<script>' + (src / 'game.js').read_text(encoding='utf-8') + '</script>')
(root / 'Sugar_Loop.html').write_text(html, encoding='utf-8')
print('Built Sugar_Loop.html')
