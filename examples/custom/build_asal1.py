# Inline the 2D compositor and the three.js module into the page (produce.py ships only index.html + shared assets).
# usage: python3 examples/custom/build_asal1.py → output/hf_asal1.html, then
#        python3 scripts/produce.py output/storyboard.json output/final.mp4 --engine=hyperframes --html=output/hf_asal1.html
import os
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
rd = lambda p: open(os.path.join(R, p), encoding="utf-8").read()
page = rd("examples/asal1.cinema.hf.html")
page = page.replace('<script type="module" src="assets/asal1-3d.js"></script>', '<script type="module">\n' + rd("examples/custom/asal1-3d.js") + "\n</script>")
page = page.replace('<script src="assets/asal1.js"></script><!-- build: python3 examples/custom/build_asal1.py inlines asal1.js and asal1-3d.js -->', "<script>\n" + rd("examples/custom/asal1.js") + "\n</script>")
assert "assets/asal1" not in page
open(os.path.join(R, "output/hf_asal1.html"), "w", encoding="utf-8").write(page)
print("ok", len(page))
