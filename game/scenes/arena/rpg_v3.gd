extends Node3D
## Prototype isolated from the original Carbon arena.
const MOVE_SPEED := 4.5
const RUN_SPEED := 7.0
const MAX_ENERGY := 100.0
const ATTACK_RANGE := 2.4
const ATTACK_COST := 15.0
const ATTACK_DAMAGE := 25
const SAVE_PATH := "user://carbon_rpg_v3.cfg"
const SLOTS := ["weapon", "armor", "helmet", "cape"]
const ITEMS := {
	"wood_blade": {"name":"Lâmina de madeira","slot":"weapon","atk":5,"def":0,"req":1},
	"cloth_armor": {"name":"Traje de treino","slot":"armor","atk":0,"def":2,"req":1},
	"cloth_helmet": {"name":"Faixa de tecido","slot":"helmet","atk":0,"def":1,"req":1},
	"cloth_cape": {"name":"Capa de aprendiz","slot":"cape","atk":0,"def":1,"req":1},
	"iron_blade": {"name":"Lâmina de ferro","slot":"weapon","atk":12,"def":0,"req":2},
	"iron_armor": {"name":"Armadura de ferro","slot":"armor","atk":0,"def":5,"req":2},
	"iron_helmet": {"name":"Elmo de ferro","slot":"helmet","atk":0,"def":3,"req":3},
	"guardian_cape": {"name":"Capa do guardião","slot":"cape","atk":3,"def":3,"req":3}
}
const LOOT := ["iron_blade","iron_armor","iron_helmet","guardian_cape"]
var owned: Array[String] = ["wood_blade","cloth_armor","cloth_helmet","cloth_cape"]
var equipped := {"weapon":"wood_blade","armor":"cloth_armor","helmet":"cloth_helmet","cape":"cloth_cape"}
var gold := 0
var inventory_open := false
var save_status := "Local"
var saving_enabled := true
@onready var inventory_panel: PanelContainer = $HUD/Inventory
@onready var inventory_label: Label = $HUD/Inventory/Content
@onready var progression_label: Label = $HUD/Panel/VBox/Progression
const GRAVITY := 18.0

@onready var player: CharacterBody3D = $Player
@onready var murim: Node3D = $Player/Visual/Murim
@onready var cacador: Node3D = $Player/Visual/Cacador
@onready var visual: Node3D = $Player/Visual
@onready var camera: Camera3D = $Camera3D
@onready var target: Node3D = $Target
@onready var target_mesh: MeshInstance3D = $Target/Mesh
@onready var title_label: Label = $HUD/Panel/VBox/Title
@onready var health_bar: ProgressBar = $HUD/Panel/VBox/Health
@onready var energy_bar: ProgressBar = $HUD/Panel/VBox/Energy
@onready var target_label: Label = $HUD/Panel/VBox/TargetStatus
@onready var info: Label = $HUD/Panel/VBox/Info
var enemy_state := "Patrulha"
var enemy_home := Vector3(0, 0, -5.5)
var enemy_timer := 0.0
var enemy_hits := 0
var defeated := 0
var xp := 0
var dead := false
var active_character := "Murim"
var health := 100.0
var energy := MAX_ENERGY
var target_hp := 100
var attack_count := 0
var attack_left := 0.0
var respawn_left := 0.0
var camera_angle := 0.0
var notice := "Aproxime-se do guardião."
var notice_left := 4.0

func _ready() -> void:
	_bind(&"carbon_inventory", [KEY_I])
	for i in range(4):
		_bind(StringName("carbon_slot_%d" % i), [KEY_1 + i])
	_bind(&"carbon_restart", [KEY_R])
	_bind(&"carbon_left", [KEY_A, KEY_LEFT])
	_bind(&"carbon_right", [KEY_D, KEY_RIGHT])
	_bind(&"carbon_forward", [KEY_W, KEY_UP])
	_bind(&"carbon_back", [KEY_S, KEY_DOWN])
	_bind(&"carbon_run", [KEY_SHIFT])
	_bind(&"carbon_switch", [KEY_TAB])
	_bind(&"carbon_attack", [KEY_SPACE])
	_bind(&"carbon_cultivate", [KEY_F])
	_bind(&"carbon_orbit_left", [KEY_Q])
	_bind(&"carbon_orbit_right", [KEY_E])
	for model in [murim, cacador]:
		var anim: AnimationPlayer = model.get_node("AnimationPlayer")
		for clip in [&"idle", &"cultivate"]:
			if anim.has_animation(clip):
				anim.get_animation(clip).loop_mode = Animation.LOOP_LINEAR
		_add_locomotion(model, anim)
	_load_progress(SAVE_PATH)
	_select_character(active_character)
	camera.position = player.position + Vector3(0, 5.5, 8)
	camera.look_at(player.position + Vector3.UP)
	_update_hud()
	print("CARBON_RPG_V3_READY")

func _bind(action: StringName, keys: Array) -> void:
	if InputMap.has_action(action):
		return
	InputMap.add_action(action)
	for key in keys:
		var event := InputEventKey.new()
		event.physical_keycode = key
		InputMap.action_add_event(action, event)

func _anim() -> AnimationPlayer:
	return (murim if active_character == "Murim" else cacador).get_node("AnimationPlayer") as AnimationPlayer

func _select_character(character: String) -> void:
	active_character = character
	murim.visible = character == "Murim"
	cacador.visible = not murim.visible
	(murim.get_node("AnimationPlayer") as AnimationPlayer).stop()
	(cacador.get_node("AnimationPlayer") as AnimationPlayer).stop()
	attack_left = 0.0
	_anim().play(&"idle")
	_update_hud()

func _physics_process(delta: float) -> void:
	if Input.is_action_just_pressed(&"carbon_inventory"):
		inventory_open = not inventory_open
		inventory_panel.visible = inventory_open
		player.velocity = Vector3.ZERO
		_update_hud()
	if inventory_open:
		for i in range(4):
			if Input.is_action_just_pressed(StringName("carbon_slot_%d" % i)):
				_cycle_slot(SLOTS[i])
		return
	if dead:
		if Input.is_action_just_pressed(&"carbon_restart"):
			get_tree().reload_current_scene()
		return
	if Input.is_action_just_pressed(&"carbon_switch") and attack_left <= 0.0:
		_select_character("Cacador" if active_character == "Murim" else "Murim")
		_save_progress()
	var orbit := Input.get_axis(&"carbon_orbit_left", &"carbon_orbit_right")
	camera_angle += orbit * delta * 1.6
	var axis := Input.get_vector(&"carbon_left", &"carbon_right", &"carbon_forward", &"carbon_back")
	var direction := Vector3(axis.x, 0, axis.y).rotated(Vector3.UP, camera_angle)
	var speed := RUN_SPEED if Input.is_action_pressed(&"carbon_run") else MOVE_SPEED
	attack_left = maxf(0.0, attack_left - delta)
	if Input.is_action_just_pressed(&"carbon_attack") or Input.is_action_just_pressed(&"carbon_mouse_attack"):
		_attack()
	if attack_left > 0.0:
		direction = Vector3.ZERO
	player.velocity.x = direction.x * speed
	player.velocity.z = direction.z * speed
	if not player.is_on_floor():
		player.velocity.y -= GRAVITY * delta
	else:
		player.velocity.y = -0.1
	player.move_and_slide()
	player.position.x = clampf(player.position.x, -9.0, 9.0)
	player.position.z = clampf(player.position.z, -9.0, 9.0)
	if direction.length_squared() > 0.01:
		visual.rotation.y = lerp_angle(visual.rotation.y, atan2(direction.x, direction.z), minf(delta * 12.0, 1.0))
	if attack_left <= 0.0:
		var cultivating := Input.is_action_pressed(&"carbon_cultivate") and direction.length_squared() < 0.01
		var desired: StringName = &"cultivate" if cultivating else &"idle"
		if direction.length_squared() > 0.01:
			desired = &"run" if speed == RUN_SPEED else &"walk"
		if _anim().current_animation != desired:
			_anim().play(desired, 0.15)
		energy = minf(MAX_ENERGY, energy + (22.0 if cultivating else 6.0) * delta)
	if respawn_left > 0.0:
		respawn_left -= delta
		if respawn_left <= 0.0:
			target_hp = 100
			target.visible = true
			target.position = enemy_home
			enemy_state = "Patrulha"
			enemy_timer = 0.0
	_update_enemy(delta)
	if dead:
		_update_hud()
		return
	if notice_left > 0.0:
		notice_left -= delta
		if notice_left <= 0.0:
			notice = "Espaço / clique: atacar | F: cultivar"
	var offset := Vector3(0, 5.5, 8).rotated(Vector3.UP, camera_angle)
	camera.position = camera.position.lerp(player.position + offset, 1.0 - exp(-8.0 * delta))
	camera.look_at(player.position + Vector3(0, 1.0, 0))
	_update_hud()

func _attack() -> void:
	if attack_left > 0.0:
		return
	if energy < ATTACK_COST:
		notice = "Energia insuficiente. Segure F para recuperar."
		notice_left = 2.0
		return
	energy -= ATTACK_COST
	attack_count += 1
	attack_left = 0.59
	_anim().play(&"attack", 0.05)
	if target_hp > 0 and player.position.distance_to(target.position) <= ATTACK_RANGE:
		target_hp = maxi(0, target_hp - _attack_power())
		notice = "Acerto! -%d HP" % _attack_power()
		if target_hp == 0:
			defeated += 1
			_award_loot()
			enemy_state = "Derrotado"
			target.visible = false
			respawn_left = 3.0
			notice = "Vitória! +25 XP, +10 ouro."
	else:
		notice = "Ataque fora do alcance."
	notice_left = 2.0

func _update_hud() -> void:
	title_label.text = "CARBON  /  " + ("MURIM" if active_character == "Murim" else "CAÇADOR")
	health_bar.value = health
	energy_bar.value = energy
	target_label.text = "GUARDIÃO %d HP | %s\nXP %d  |  Vitórias %d" % [target_hp, enemy_state, xp, defeated]
	info.text = notice
	progression_label.text = "Nível %d | Rank %s | Ouro %d\nATQ %d | DEF %d | %s" % [_level(), _rank(), gold, _attack_power(), _defense(), save_status]
	if inventory_open:
		_refresh_inventory()

func _enter_tree() -> void:
	if not InputMap.has_action(&"carbon_mouse_attack"):
		InputMap.add_action(&"carbon_mouse_attack")
		var event := InputEventMouseButton.new()
		event.button_index = MOUSE_BUTTON_LEFT
		InputMap.action_add_event(&"carbon_mouse_attack", event)

## Simple state machine for the first training enemy. No navigation required in the empty arena.
func _update_enemy(delta: float) -> void:
	if target_hp <= 0:
		return
	var offset := player.position - target.position
	offset.y = 0.0
	var distance := offset.length()
	enemy_timer = maxf(0.0, enemy_timer - delta)
	if distance > 9.0:
		enemy_state = "Retorno"
		target.position = target.position.move_toward(enemy_home, 2.4 * delta)
		if target.position.distance_to(enemy_home) < 0.1:
			enemy_state = "Patrulha"
		return
	if enemy_state == "Preparando":
		if enemy_timer <= 0.0:
			if distance <= 2.0:
				health = maxf(0.0, health - float(_incoming_damage()))
				enemy_hits += 1
				notice = "Guardião acertou! -%d HP" % _incoming_damage()
				notice_left = 1.4
				if health <= 0.0:
					dead = true
					notice = "Derrotado. Pressione R para reiniciar."
			enemy_state = "Recuperando"
			enemy_timer = 1.1
		return
	if enemy_state == "Recuperando" and enemy_timer > 0.0:
		return
	if distance <= 1.55:
		enemy_state = "Preparando"
		enemy_timer = 0.65
	elif distance < 6.5 or enemy_state == "Perseguindo" or enemy_state == "Recuperando":
		enemy_state = "Perseguindo"
		target.position += offset.normalized() * minf(2.1 * delta, maxf(0.0, distance - 1.4))
	else:
		enemy_state = "Patrulha"
		target.position = target.position.move_toward(enemy_home, 1.5 * delta)

## Prototype in-place gait tracks generated from the imported AccuRIG rest pose.
## No original GLB is modified; the clips are installed in the local runtime library.
func _add_locomotion(model: Node3D, anim: AnimationPlayer) -> void:
	var skeleton := model.find_child("Skeleton3D", true, false) as Skeleton3D
	if skeleton == null:
		push_warning("Missing skeleton: " + model.name)
		return
	var library := anim.get_animation_library(&"")
	for kind in [&"walk", &"run"]:
		if library.has_animation(kind):
			continue
		var running: bool = kind == &"run"
		var clip := Animation.new()
		clip.length = 0.64 if running else 0.96
		clip.loop_mode = Animation.LOOP_LINEAR
		var stride := 0.65 if running else 0.38
		for i in skeleton.get_bone_count():
			var bone_name := skeleton.get_bone_name(i)
			var rest := skeleton.get_bone_rest(i).basis.get_rotation_quaternion()
			var global_basis := skeleton.get_bone_global_rest(i).basis.orthonormalized()
			var axis_x := (global_basis.inverse() * Vector3.RIGHT).normalized()
			var axis_z := (global_basis.inverse() * Vector3.BACK).normalized()
			var track := clip.add_track(Animation.TYPE_ROTATION_3D)
			clip.track_set_path(track, NodePath(str(model.get_path_to(skeleton)) + ":" + str(bone_name)))
			for frame in range(17):
				var phase := TAU * float(frame) / 16.0
				var side := 1.0 if "_L_" in bone_name else -1.0
				var swing := sin(phase) * side
				var angle := 0.0
				var lower_arm := 0.0
				if bone_name.ends_with("_Thigh"):
					angle = stride * swing
				elif bone_name.ends_with("_Calf"):
					angle = -maxf(0.0, swing) * (0.95 if running else 0.55)
				elif bone_name.ends_with("_Foot"):
					angle = 0.15 * swing
				elif bone_name.ends_with("_Upperarm"):
					angle = -stride * swing * 0.7
					lower_arm = -side * 0.42
				elif bone_name.ends_with("_Forearm"):
					angle = -0.2 - (0.25 if running else 0.1) * absf(swing)
				var q := rest * Quaternion(axis_z, lower_arm) * Quaternion(axis_x, angle)
				clip.rotation_track_insert_key(track, clip.length * float(frame) / 16.0, q.normalized())
		library.add_animation(kind, clip)

func _level() -> int:
	return mini(25, 1 + int(xp / 100.0))

func _rank() -> String:
	var ranks := ["F","E","D","C","B","A","S"]
	return ranks[mini(6, int((_level() - 1) / 4.0))]

func _attack_power() -> int:
	var result := ATTACK_DAMAGE + (_level() - 1) * 2
	for id in equipped.values():
		if ITEMS.has(id):
			result += int(ITEMS[id]["atk"])
	return result

func _defense() -> int:
	var result := 0
	for id in equipped.values():
		if ITEMS.has(id):
			result += int(ITEMS[id]["def"])
	return result

func _incoming_damage() -> int:
	return maxi(2, 12 - _defense())

func _equip(id: String, persist: bool = true) -> bool:
	if not ITEMS.has(id) or not owned.has(id) or int(ITEMS[id]["req"]) > _level():
		return false
	equipped[ITEMS[id]["slot"]] = id
	if persist:
		_save_progress()
	_update_hud()
	return true

func _cycle_slot(slot: String) -> void:
	var choices: Array[String] = []
	for id in owned:
		if ITEMS[id]["slot"] == slot and int(ITEMS[id]["req"]) <= _level():
			choices.append(id)
	if choices.is_empty():
		return
	var next := (choices.find(str(equipped.get(slot, ""))) + 1) % choices.size()
	_equip(choices[next])

func _award_loot() -> void:
	xp += 25
	gold += 10
	var item: String = LOOT[(defeated - 1) % LOOT.size()]
	if not owned.has(item):
		owned.append(item)
	_save_progress()

func _refresh_inventory() -> void:
	var lines: Array[String] = ["ARSENAL   /   I para fechar", "Nível %d • %d itens • %d ouro" % [_level(), owned.size(), gold], ""]
	for i in range(SLOTS.size()):
		var slot: String = SLOTS[i]
		var id: String = equipped.get(slot, "")
		lines.append("%d  %s" % [i + 1, str(ITEMS[id]["name"]) if ITEMS.has(id) else "Vazio"])
		for candidate in owned:
			if ITEMS[candidate]["slot"] == slot and candidate != id:
				var item: Dictionary = ITEMS[candidate]
				lines.append("     %s%s" % [item["name"], " (nível %d)" % item["req"] if int(item["req"]) > _level() else " [disponível]"])
		lines.append("")
	lines.append("1–4: trocar equipamento disponível")
	lines.append("Bônus: ATQ %d / DEF %d" % [_attack_power(), _defense()])
	inventory_label.text = "\n".join(lines)

func _save_progress(path: String = SAVE_PATH) -> bool:
	if not saving_enabled and path == SAVE_PATH:
		return false
	var cfg := ConfigFile.new()
	cfg.set_value("progress", "version", 1)
	cfg.set_value("progress", "xp", xp)
	cfg.set_value("progress", "gold", gold)
	cfg.set_value("progress", "victories", defeated)
	cfg.set_value("progress", "character", active_character)
	cfg.set_value("progress", "owned", owned)
	cfg.set_value("progress", "equipped", equipped)
	var temp := path + ".tmp"
	var err := cfg.save(temp)
	if err == OK:
		err = DirAccess.rename_absolute(ProjectSettings.globalize_path(temp), ProjectSettings.globalize_path(path))
	if path == SAVE_PATH:
		save_status = "Salvo" if err == OK else "Falha ao salvar"
	return err == OK

func _load_progress(path: String = SAVE_PATH) -> bool:
	if not FileAccess.file_exists(path):
		return false
	var cfg := ConfigFile.new()
	if cfg.load(path) != OK or cfg.get_value("progress", "version", 0) != 1:
		if path == SAVE_PATH:
			saving_enabled = false
			save_status = "Save inválido"
		return false
	var loaded_xp: Variant = cfg.get_value("progress", "xp", 0)
	var loaded_gold: Variant = cfg.get_value("progress", "gold", 0)
	var loaded_wins: Variant = cfg.get_value("progress", "victories", 0)
	var loaded_owned: Variant = cfg.get_value("progress", "owned", [])
	var loaded_equipped: Variant = cfg.get_value("progress", "equipped", {})
	var character: Variant = cfg.get_value("progress", "character", "Murim")
	if not (loaded_xp is int and loaded_gold is int and loaded_wins is int and loaded_owned is Array and loaded_equipped is Dictionary):
		if path == SAVE_PATH:
			saving_enabled = false
			save_status = "Save inválido"
		return false
	xp = maxi(0, loaded_xp)
	gold = maxi(0, loaded_gold)
	defeated = maxi(0, loaded_wins)
	active_character = "Cacador" if character == "Cacador" else "Murim"
	for id in loaded_owned:
		if id is String and ITEMS.has(id) and not owned.has(id):
			owned.append(id)
	for slot in SLOTS:
		var id: Variant = loaded_equipped.get(slot, "")
		if id is String and owned.has(id) and ITEMS.has(id) and ITEMS[id]["slot"] == slot and int(ITEMS[id]["req"]) <= _level():
			equipped[slot] = id
	if path == SAVE_PATH:
		save_status = "Carregado"
	return true

## Runs against an isolated temporary save, restoring the live state afterwards.
func _test_progression() -> Dictionary:
	var old := {"xp":xp,"gold":gold,"defeated":defeated,"owned":owned.duplicate(),"equipped":equipped.duplicate(),"character":active_character}
	var path := "user://carbon_rpg_test_%d.cfg" % Time.get_ticks_usec()
	xp = 0
	gold = 0
	defeated = 0
	if not owned.has("iron_blade"):
		owned.append("iron_blade")
	var locked := not _equip("iron_blade", false)
	xp = 100
	gold = 40
	defeated = 4
	var equipped_ok := _equip("iron_blade", false)
	var power := _attack_power()
	var saved := _save_progress(path)
	xp = 0
	gold = 0
	defeated = 0
	equipped["weapon"] = "wood_blade"
	var loaded := _load_progress(path)
	var restored: bool = xp == 100 and gold == 40 and defeated == 4 and equipped["weapon"] == "iron_blade"
	# Check replacement of an existing save as well.
	var replaced := _save_progress(path)
	DirAccess.remove_absolute(ProjectSettings.globalize_path(path))
	xp = old["xp"]
	gold = old["gold"]
	defeated = old["defeated"]
	owned.assign(old["owned"])
	equipped = old["equipped"]
	active_character = old["character"]
	_update_hud()
	return {"level_requirement":locked,"equip":equipped_ok,"attack":power,"save":saved,"load":loaded,"restored":restored,"replace_save":replaced}
