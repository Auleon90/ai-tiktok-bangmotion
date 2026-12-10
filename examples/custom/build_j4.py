# inline the main script into the page (produce.py ships only index.html + shared assets)
# usage: python3 examples/custom/build_j4.py  → output/hf_page.html, then produce.py --engine=hyperframes --html=output/hf_page.html
import sys, os
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
page = open(os.path.join(R, "examples/jodoh4.cinema.hf.html"), encoding="utf-8").read()
js = open(os.path.join(R, "examples/custom/jodoh4.js"), encoding="utf-8").read()
out = page.replace('<script src="assets/jodoh4.js"></script><!-- build: python3 examples/custom/build_j4.py inlines examples/custom/jodoh4.js -->', "<script>\n" + js + "\n</script>")
open(os.path.join(R, "output/hf_page.html"), "w", encoding="utf-8").write(out)
print("ok", len(out))
