#!/usr/bin/env bash

cd /opt/linguistica || exit 1

DATABASE_URL="postgresql://linguistica@/${DEPLOYMENT_GROUP_NAME}?host=/var/run/postgresql" pnpm run migrate up
