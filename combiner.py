from pathlib import Path
import re

# Dateien einlesen
html = Path("index.html").read_text(encoding="utf-8")
css = Path("style.css").read_text(encoding="utf-8")
js = Path("script.js").read_text(encoding="utf-8")

# Verhindert, dass ein </script> innerhalb des JS-Codes
# den HTML-Scriptblock vorzeitig beendet.
js = js.replace("</script>", "<\\/script>")

# CSS-Verknüpfung durch eingebettetes CSS ersetzen
html, css_count = re.subn(
    r'<link\b[^>]*href=["\']style\.css["\'][^>]*>',
    lambda _: f"<style>\n{css}\n</style>",
    html,
    count=1,
    flags=re.IGNORECASE,
)

# JavaScript-Verknüpfung durch eingebettetes JS ersetzen
html, js_count = re.subn(
    r'<script\b[^>]*src=["\']script\.js["\'][^>]*>\s*</script>',
    lambda _: f"<script>\n{js}\n</script>",
    html,
    count=1,
    flags=re.IGNORECASE,
)

# Prüfen, ob beide Verknüpfungen gefunden wurden
if css_count == 0:
    raise ValueError("CSS-Verknüpfung zu style.css wurde nicht gefunden.")

if js_count == 0:
    raise ValueError("JavaScript-Verknüpfung zu script.js wurde nicht gefunden.")

# Zusammengeführte HTML-Datei speichern
output_dir = Path("All In One")
output_dir.mkdir(parents=True, exist_ok=True)

output_file = output_dir / "PokerTournamentApp.html"
output_file.write_text(html, encoding="utf-8")

print(f"Fertig: {output_file.resolve()}")