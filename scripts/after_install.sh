#!/usr/bin/env bash

mkdir -p "/opt/linguistica"
rm -rf "/opt/linguistica/${DEPLOYMENT_GROUP_NAME}"

mv /tmp/linguistica "/opt/linguistica/${DEPLOYMENT_GROUP_NAME}"

chown -R linguistica:linguistica /opt/linguistica
chmod -R 755 /opt/linguistica

rm -rf /tmp/linguistica