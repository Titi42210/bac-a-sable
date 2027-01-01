# Atelier, version 3 (canyon et base polaire)

Blender 5.3 (`pip install bpy`) fabrique les modèles ; le résultat est dans `cobalt/modeles3/`.

1. `corps.py`, `base.py` : corps et uniforme (tissu simulé). `kit.py`, `soldats.py`, `fusil.py`, `props.py` : équipement.
2. `cuit.py ami|fant|cour|cost|boucl|lanc|fusil|poteau3|poutre3|cage3` : allège et peint les modèles. Ensuite, toujours `lisse.py` avec les mêmes noms (corrige coudes et chevilles).
3. `anim.py`, `gestes.py ami fant` : mouvements. `nature.py` : rochers, falaises, arbres. `ciel4.py`, `ciel_n.py` : ciels et sols. `boum.py` : explosion.
4. `essai.py` : page d'essai. `captures.cjs` : images de contrôle.

Les chemins visent l'ordinateur de travail (`/home/user/a3`, `/tmp/src/ph`, `/tmp/mh`) : à adapter.

## Sources, toutes libres de droits (CC0)

- Corps humain : MakeHuman, données du paquet Python `anny`.
- Poly Haven : namaqualand_cliff_01 et 02, namaqualand_boulder_02, 04 et 05, namaqualand_rocks_01, old_military_crate, covered_car, shrub_02, quiver_tree_02, dead_quiver_trunk, barrel_03, concrete_road_barrier_02, sandy_gravel_02, rocky_trail, worn_asphalt, ciel goegap ; pour la neige : snow_02, snow_floor, ciel snowy_hillside. Pour la mer et la ville (ciel_mv.py) : ciels small_harbour_sunset et shanghai_bund, sols concrete_floor_worn_001 et asphalt_02.
- Soldats, fusil, portes, cage, mouvements et explosion : originaux.
