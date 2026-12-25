HOMEWORTH - AGENT PROPERTY MANAGEMENT IMPLEMENTATION

This is a source overlay. Extract the archive into the root of your existing
mini-project repository, preserving the frontend/ and backend/ folder paths.
It contains only new or modified source files; it does not include node_modules,
.env files, or credentials.

FEATURES
- Approved agents can create, view, edit and delete their own property listings.
- New listings are saved in MongoDB with status=pending.
- Editing a listing sends it back to pending review.
- Agents see pending, approved and rejected counts and any admin review note.
- Admins can review agent submissions and approve/reject them with an optional note.
- Only approved and active agent listings are returned by the public API.
- Public Home and Properties pages include approved agent listings; property details
  can load a database-backed listing by its MongoDB ID.
- Existing sample properties and the existing local-storage Admin Properties page
  are retained. Agent submissions use the new MongoDB-backed review workflow.

BACKEND API
Public:
  GET    /api/properties
  GET    /api/properties/:id

Agent (Bearer token; approved and active agent only):
  GET    /api/properties/agent/mine
  POST   /api/properties/agent
  PUT    /api/properties/agent/:id
  DELETE /api/properties/agent/:id

Admin (Bearer token; admin only):
  GET    /api/properties/admin/submissions?status=pending|approved|rejected
  PATCH  /api/properties/admin/:id/review
         JSON body: { "status": "approved"|"rejected", "reviewNote": "optional note" }

APPLY
1. Extract this archive into:
   /projects/anchu/entry/mini-project
   Choose the option to merge folders and overwrite the listed source files.

2. No new npm packages are required.

3. Restart the backend from the backend directory:
   npm run dev

4. Restart the frontend from the frontend directory:
   npm run dev

5. Test with an approved agent account:
   /agent/login -> /agent/dashboard -> My Properties -> Add Property

6. Sign in as admin:
   /admin -> Property Approvals
   Approve the pending submission.

7. Open /properties (or Home) in a public browser session. The approved listing
   should appear. Pending and rejected listings are not exposed publicly.

SECURITY NOTES
- Agent ownership is enforced in MongoDB queries on the server; a client cannot
  edit or delete another agent's property by changing an ID.
- The API never accepts agent, status, rating, popularity, active, or review fields
  from agent submissions. The server assigns the authenticated agent and pending
  status itself.
- Do not add .env files or database credentials to Git.

IMPLEMENTATION LIMITATIONS
- The existing sample listings remain in frontend/src/data/properties.js.
  This implementation does not migrate those demo listings into MongoDB.
- Existing Admin Properties (the original manually managed sample-property page)
  continues using its current localStorage storage. The new Property Approvals page
  manages agent-submitted MongoDB listings separately.
- Image upload/storage is not included; agents currently provide an image URL.
