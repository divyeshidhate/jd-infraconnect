# JD Infraconnect

Static website and brand kit for JD Infraconnect, served with GitHub Pages.

- Website: the repository root (`index.html`)
- Brand kit: `brand-kit/`

## Add photos to "Projects completed"

1. Put the photo in `project-completed-images/`, for example `project-05.jpg`.
2. Optional: add its description and caption to `project-completed-images/projects.json`.
3. Run `python3 tools/update_projects.py` (needs `pip install pillow`), then commit the changes.

The script makes the web-sized copies and updates `projects.html` and the home page.

## Search engines

`.github/workflows/search-engines.yml` runs after every push to `main`. It waits for the new version to go live, checks every page and icon, and tells Bing (through IndexNow) to recrawl. The long-named `.txt` file in the root is the IndexNow key, so keep it. When you add a page, add it to `sitemap.xml`.
