# WhatsApp Group Message Sender Implementation Plan

## Steps (Approved by User):

- [x] **Step 1**: Add group listing functionality on 'ready' event to easily get Group IDs. (Edit index.js - add listChatsAndLogGroups)
- [x] Create TODO.md (current)

- [x] **Step 2**: Update config validation to support optional `groups` array.
- [x] **Step 3**: Extend sending loop in 'ready' to handle both `contacts` and `groups`.
- [ ] **Step 4**: Test: Run `node index.js`, verify logs and sends.

## Usage After Completion:

1. Edit config.json: Add `\"groups\": [{\"name\": \"My Group\", \"id\": \"GROUPID@g.us\"}]`
2. `node index.js` - Scan QR once, lists your groups, sends to config'd groups/contacts.

Progress tracked here.
