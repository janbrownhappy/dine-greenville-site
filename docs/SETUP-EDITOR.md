# Site manager setup: Pages CMS editor

Pages CMS (hosted, free plan) edits the Markdown and JSON in this repository. Editors are invited by email and need no GitHub account. You, as manager, sign in with GitHub.

## Cost
- **Free** covers everything this site needs: editing, photo uploads, inviting editors by email.
- **Pro** ($29 a month or $288 a year, per repository) adds **roles**, for example limiting an editor to Events only or stopping deletes. Not needed to launch. Nothing here turns it on.

## One-time setup (about 10 minutes)
1. Merge the website branch into `main` (I'll do this with you at launch).
2. Go to **app.pagescms.org** and choose **Sign in with GitHub**.
3. When asked, **install the Pages CMS GitHub App** on the account that owns `dine-greenville-site`. Choose **Only select repositories** and pick `dine-greenville-site`.
4. Back in Pages CMS, open `dine-greenville-site` and make sure the branch shown is `main`.
5. Open **Configuration** in the sidebar. It should say the configuration is valid. If it shows **Invalid**, send me the message it shows.
6. Open **Magazine → Stories** and check that the stories are listed.

## Invite an editor
1. In the project, open **Collaborators → Invite collaborator**.
2. Enter their email address and send.
3. They open the email link and sign in **with that same email address**. They see the forms, not the files.
4. To remove someone: **Collaborators**, then remove them.

On the free plan, invited editors can create, edit and delete anything in the editor, on any branch. They can't change the configuration, invite others, or touch the code or workflows. Deletes can be undone from Git history.

## Problem emails
- `.github/workflows/content-check.yml` runs after every save. If a save would publish a placeholder or break the build, it opens a GitHub issue titled **"Website not updated: content needs a fix"**, assigned to you. GitHub emails it to you, listing the file and field.
- To send it to someone else's GitHub account, add a repository variable `SITE_MANAGER_GITHUB` (**Settings → Secrets and variables → Actions → Variables**).
- Make sure GitHub notifications for **Issues → Assigned** are on: **github.com/settings/notifications**.
- Cloudflare Pages also keeps the last good version live when a build fails. Turn on **Notifications → Pages → Deployment failure** emails in Cloudflare as a second alert.

## Change a published web address
Story file names are the web addresses (`content/posts/<name>.md` → `/stories/<name>`). Renaming is switched off in the editor. To change one: rename the file in GitHub, then add a line to `public/_redirects`:

    /stories/old-name  /stories/new-name  301
