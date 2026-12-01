extends Node3D
## Prototype isolated from the original Carbon arena.
const MOVE_SPEED := 4.5
const RUN_SPEED := 7.0
const MAX_ENERGY := 100.0
const ATTACK_RANGE := 2.4
const ATTACK_COST := 15.0
const ATTACK_DAMAGE := 25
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
	_select_character("Murim")
	camera.position = player.position + Vector3(0, 5.5, 8)
	camera.look_at(player.position + Vector3.UP)
	_update_hud()
	print("CARBON_COMBAT_V2_READY")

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
	if dead:
		if Input.is_action_just_pressed(&"carbon_restart"):
			get_tree().reload_current_scene()
		return
	if Input.is_action_just_pressed(&"carbon_switch") and attack_left <= 0.0:
		_select_character("Cacador" if active_character == "Murim" else "Murim")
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
		target_hp = maxi(0, target_hp - ATTACK_DAMAGE)
		notice = "Acerto! -%d HP" % ATTACK_DAMAGE
		if target_hp == 0:
			defeated += 1
			xp += 25
			enemy_state = "Derrotado"
			target.visible = false
			respawn_left = 3.0
			notice = "Alvo derrotado! Retorno em 3 s."
	else:
		notice = "Ataque fora do alcance."
	notice_left = 2.0

func _update_hud() -> void:
	title_label.text = "CARBON  /  " + ("MURIM" if active_character == "Murim" else "CAÇADOR")
	health_bar.value = health
	energy_bar.value = energy
	target_label.text = "GUARDIÃO %d HP | %s\nXP %d  |  Vitórias %d" % [target_hp, enemy_state, xp, defeated]
	info.text = notice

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
				health = maxf(0.0, health - 12.0)
				enemy_hits += 1
				notice = "Guardião acertou! -12 HP"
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
