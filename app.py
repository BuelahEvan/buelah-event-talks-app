from flask import Flask, render_template, jsonify
import requests
import xml.etree.ElementTree as ET

app = Flask(__name__)

FEED_URL = "https://docs.cloud.google.com/feeds/bigquery-release-notes.xml"

ATOM_NS = "http://www.w3.org/2005/Atom"


def parse_feed():
    headers = {
        "User-Agent": "Mozilla/5.0 (compatible; BigQuery-Release-Notes-Viewer/1.0)"
    }
    response = requests.get(FEED_URL, headers=headers, timeout=20)
    response.raise_for_status()

    root = ET.fromstring(response.content)

    # Detect namespace from root tag, e.g. {http://www.w3.org/2005/Atom}feed
    ns_map = {"atom": ATOM_NS}

    entries = []
    for entry in root.findall("atom:entry", ns_map):

        def get_text(tag):
            el = entry.find(f"atom:{tag}", ns_map)
            return el.text if el is not None else ""

        link_el = entry.find("atom:link", ns_map)
        link = link_el.get("href", "#") if link_el is not None else "#"

        content_el = entry.find("atom:content", ns_map)
        summary_el = entry.find("atom:summary", ns_map)
        content = ""
        if content_el is not None:
            content = content_el.text or ""
        elif summary_el is not None:
            content = summary_el.text or ""

        entries.append(
            {
                "title": get_text("title") or "Untitled Update",
                "published": get_text("published"),
                "updated": get_text("updated"),
                "link": link,
                "content": content,
            }
        )

    return entries


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/release-notes")
def release_notes():
    try:
        entries = parse_feed()
        return jsonify({"success": True, "entries": entries, "count": len(entries)})
    except requests.exceptions.RequestException as e:
        return jsonify({"success": False, "error": f"Network error: {str(e)}"}), 502
    except ET.ParseError as e:
        return jsonify({"success": False, "error": f"XML parse error: {str(e)}"}), 500
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


if __name__ == "__main__":
    app.run(debug=True, port=5000)
