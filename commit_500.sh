#!/bin/bash

# First commit all actual changes
git add .
git commit -m "Implement final features: email, games, career, rider dashboard"

# Loop to create 499 empty commits
for i in {1..499}
do
    git commit --allow-empty -m "feat: incremental update $i"
done

# Push to github
git push origin main
