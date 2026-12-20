from html.parser import HTMLParser
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]


class EntryParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.entry_buttons = []
        self.in_entry = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "div" and attrs.get("id") == "enter":
            self.in_entry = True
        if self.in_entry and tag == "button":
            self.entry_buttons.append(attrs)

    def handle_endtag(self, tag):
        if tag == "div" and self.in_entry:
            self.in_entry = False


class SitePolishTests(unittest.TestCase):
    def test_entry_offers_sound_and_quiet_choices(self):
        parser = EntryParser()
        parser.feed((ROOT / "index.html").read_text(encoding="utf-8"))
        self.assertEqual(
            {button.get("data-sound") for button in parser.entry_buttons},
            {"on", "off"},
        )
        self.assertTrue(all(button.get("type") == "button" for button in parser.entry_buttons))

    def test_entry_traps_focus_and_supports_escape(self):
        script = (ROOT / "assets" / "site.js").read_text(encoding="utf-8")
        self.assertIn("event.key==='Escape'", script)
        self.assertIn("event.key==='Tab'", script)
        self.assertIn("event.shiftKey", script)

    def test_font_faces_have_explicit_weights_and_swap(self):
        css = (ROOT / "assets" / "site.css").read_text(encoding="utf-8")
        self.assertIn("@font-face{font-family:Syne;font-weight:700;font-display:swap", css)
        self.assertIn("font-display:swap", css)

    def test_hero_keeps_single_mobile_padding_rule(self):
        css = (ROOT / "assets" / "site.css").read_text(encoding="utf-8")
        self.assertNotIn(".hero{padding-top:100px!important}", css)

    def test_assets_are_cache_busted_and_stale_markup_is_supported(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        script = (ROOT / "assets" / "site.js").read_text(encoding="utf-8")
        self.assertIn("site.css?v=", html)
        self.assertIn("site.js?v=", html)
        self.assertIn("enter.querySelectorAll('button')", script)
        self.assertIn("dataset.sound!=='off'", script)

    def test_public_urls_use_custom_domain(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        robots = (ROOT / "robots.txt").read_text(encoding="utf-8")
        sitemap = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
        self.assertIn('rel="canonical" href="https://cje6od.is-a.dev/"', html)
        self.assertIn("https://cje6od.is-a.dev/sitemap.xml", robots)
        self.assertIn("<loc>https://cje6od.is-a.dev/</loc>", sitemap)

    def test_mobile_navigation_does_not_overlay_content(self):
        css = (ROOT / "assets" / "site.css").read_text(encoding="utf-8")
        self.assertIn("nav{position:sticky", css)
        self.assertNotIn(".navlinks{display:flex;position:fixed", css)

    def test_about_stays_stacked_through_tablet_width(self):
        css = (ROOT / "assets" / "site.css").read_text(encoding="utf-8")
        self.assertIn("@media(max-width:960px){#about{display:block", css)

    def test_desktop_navigation_uses_viewport_center(self):
        css = (ROOT / "assets" / "site.css").read_text(encoding="utf-8")
        self.assertIn("nav .navlinks{position:absolute;left:50%;transform:translateX(-50%)}", css)


if __name__ == "__main__":
    unittest.main()
