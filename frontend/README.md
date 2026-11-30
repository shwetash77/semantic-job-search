# Semantic Job Search: React frontend

React (Vite) frontend for the Semantic Job Search API. Describe the work you want in plain words and get jobs ranked by meaning.

 **Live demo:**  https://semantic-job-search-theta.vercel.app/ | **Figma design:** _add Figma link_

## Run
    npm install
    npm run dev        # http://localhost:5173
    npm test           # Vitest + React Testing Library
    npm run build

Set `VITE_API_URL` to use a different backend (default: the live Render API).

## Design decisions
- _Add 3-4 notes after you finish the Figma file, for example: why the score is shown as a meter, why examples sit under the search box._
- Loading, empty and error states each tell the person what to do next.
- Keyboard focus is always visible, focus moves to the job title on the detail screen, and motion respects reduced-motion settings.
- Light and dark themes follow the system setting.

## Backend change required (CORS)
Add this to `app.py` in the API repo, otherwise browsers block requests from the frontend:

    from fastapi.middleware.cors import CORSMiddleware
    app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])
