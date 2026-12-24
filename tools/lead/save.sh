# save.sh "<message>" : commit, take the newest main, push, prove it
cd /home/claude/tidefall; git add -A; git commit -qm "$1"; git fetch -q origin main; N=$(git rev-list --count HEAD..origin/main)
if [ "$N" != 0 ]; then git log --format='NEW ON MAIN %h %s' HEAD..origin/main | head -8; git merge --no-edit origin/main 2>&1 | grep -i conflict && { echo "STOP: conflicts"; exit 1; }; fi
git -c push.negotiate=true push -q origin HEAD:main; git fetch -q origin main; [ "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)" ] && echo "SAVED $(git log -1 --format='%h %s')" || echo "NOT SAVED"
for d in /home/claude/tf-job*; do git -C $d -c push.negotiate=true push -q origin HEAD 2>/dev/null; done
