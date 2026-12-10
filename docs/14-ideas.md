# 14. Ideas for later

Ideas agreed but not built yet. Each one says what it would do and how.

## 14.1 Drawings that arrive by e-mail, published after review

Today a drawing sent to `hola@garabatia.com` is forwarded to the owner's Gmail and added by hand with
`tools/add_drawing.py` ([9.5](09-content.md)).

The idea, in three steps, all on the free plans:

1. **Automatic reply.** A Cloudflare Email Worker on `hola@` answers every message: *"¡Gracias! Lo revisamos
   y lo pondremos en la galería"*, and still forwards it to the owner.
2. **Drawing saved.** The same Worker takes the first image attachment, strips its metadata, and stores it
   (Cloudflare R2, or a commit on a branch through the GitHub API with a fine-grained token kept as a Worker
   secret).
3. **Pull request to review.** The Worker opens a pull request that runs `tools/add_drawing.py` with a caption
   from the e-mail subject. The owner looks at it and merges it, or closes it. Nothing is published without
   that review: the pictures are children's drawings and a photo can show a name or a face.

What it needs: Email Routing rule for `hola@` → Worker (instead of plain forwarding), an R2 bucket or a GitHub
token with *Contents* and *Pull requests* write access on `serbenda/garabatia`, a list of allowed image types
and a size limit, and a daily limit per sender so the repository cannot be flooded.

## 14.2 Asking families for drawings

Send the invitation to the families from the owner's mailbox (drafts first, sent only after the owner reads
them).
