#!/usr/bin/env bash

cd "/opt/linguistica/${DEPLOYMENT_GROUP_NAME}" || exit 1

DATABASE_URL="postgresql://linguistica@/${DEPLOYMENT_GROUP_NAME}?host=/var/run/postgresql" pnpm run migrate up
