# ES-модуль синтаксисін шын тексеру
cd /home/user/qoishy/js; for f in main ai ui render models world audio options levels core atmos; do node --input-type=module --check < $f.js || echo "ҚАТЕ $f"; done
