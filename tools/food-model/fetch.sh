#!/usr/bin/env bash
# Télécharge le modèle de reconnaissance de plats « AIY food V1 » (Google, licence Apache 2.0,
# 2 024 plats, fonctionne sur le téléphone sans connexion) et extrait sa liste de plats.
# Le modèle (21 Mo) est publié dans les Releases (tag food-model-v1) : l'appli le télécharge une seule fois.
set -u
OUT=food-model-out
mkdir -p "$OUT" tools/food-model
T=$(mktemp -d)
ok=0
try() {
  echo "Essai : $1"
  curl -sSL --retry 3 --retry-delay 5 -o "$T/dl" "$1" || return 1
  ls -l "$T/dl"; file "$T/dl"
  if file "$T/dl" | grep -qi gzip; then
    mkdir -p "$T/x" && tar xzf "$T/dl" -C "$T/x" && f=$(find "$T/x" -name '*.tflite' | head -1) && [ -n "$f" ] && cp "$f" "$T/food.tflite"
  else
    cp "$T/dl" "$T/food.tflite"
  fi
  # un vrai modèle TFLite contient la signature « TFL3 » à l'octet 4
  [ -s "$T/food.tflite" ] && [ "$(dd if="$T/food.tflite" bs=1 skip=4 count=4 2>/dev/null)" = "TFL3" ]
}
for u in \
  "https://www.kaggle.com/api/v1/models/google/aiy/tfLite/vision-classifier-food-v1/1/download" \
  "https://tfhub.dev/google/lite-model/aiy/vision/classifier/food_V1/1?lite-format=tflite" \
  "https://storage.googleapis.com/tfhub-lite-models/google/lite-model/aiy/vision/classifier/food_V1/1.tflite"; do
  if try "$u"; then ok=1; break; fi
done
[ "$ok" = 1 ] || { echo "Modèle introuvable"; exit 1; }
cp "$T/food.tflite" "$OUT/food.tflite"
ls -l "$OUT/food.tflite"
# Liste des plats : fichier joint dans les métadonnées du modèle (le .tflite est aussi un zip)
( cd "$T" && mkdir -p meta && cd meta && unzip -o ../food.tflite >/dev/null 2>&1; ls -l )
lab=$(find "$T/meta" -type f | head -1)
if [ -n "$lab" ]; then cp "$lab" tools/food-model/labels.txt; else
  curl -sSL -o tools/food-model/labels.txt "https://www.gstatic.com/aihub/tfhub/labelmaps/aiy_food_V1_labelmap.csv" || true
fi
wc -l tools/food-model/labels.txt; head -5 tools/food-model/labels.txt
