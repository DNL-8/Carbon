extends "res://scenes/arena/dungeon_v5.gd"
const DODGE_COST := 20.0
const DODGE_DURATION := 0.60
const DODGE_COOLDOWN := 2.0
const DODGE_SPEED := 8.0
var dodge_left := 0.0
var dodge_cooldown := 0.0
var dodge_direction := Vector3.ZERO
var dodge_origin := Vector3.ZERO
var dodge_distance := 0.0
var dodge_count := 0
var dodged_hits := 0
@onready var dodge_label: Label = $HUD/Panel/VBox/Dodge

func _ready() -> void:
	_bind(&"carbon_dodge", [KEY_CTRL, KEY_ALT])
	super._ready()
	print("CARBON_DUNGEON_ANIMATION_V6_READY")

func _add_locomotion(model: Node3D, anim: AnimationPlayer) -> void:
	for clip in [&"walk", &"run"]:
		if anim.has_animation(clip):
			anim.get_animation(clip).loop_mode = Animation.LOOP_LINEAR
	super._add_locomotion(model, anim)

func _start_dodge() -> bool:
	if dead or dungeon_complete or inventory_open or dodge_left > 0.0 or dodge_cooldown > 0.0 or attack_left > 0.0 or not player.is_on_floor():
		return false
	if energy < DODGE_COST:
		notice = "Energia insuficiente para esquivar."
		notice_left = 1.5
		return false
	var axis := Input.get_vector(&"carbon_left", &"carbon_right", &"carbon_forward", &"carbon_back")
	dodge_direction = Vector3(axis.x, 0.0, axis.y).rotated(Vector3.UP, camera_angle)
	if dodge_direction.length_squared() < 0.01:
		dodge_direction = Vector3(sin(visual.rotation.y), 0.0, cos(visual.rotation.y))
	dodge_direction = dodge_direction.normalized()
	visual.rotation.y = atan2(dodge_direction.x, dodge_direction.z)
	dodge_origin = player.position
	dodge_distance = 0.0
	energy -= DODGE_COST
	dodge_left = DODGE_DURATION
	dodge_cooldown = DODGE_COOLDOWN
	dodge_count += 1
	attack_left = DODGE_DURATION + 0.03
	_anim().play(&"dodge", 0.04)
	notice = "Esquiva!"
	notice_left = 1.0
	return true

func _attack() -> void:
	if dodge_left <= 0.0:
		super._attack()

func _cast_skill() -> bool:
	if dodge_left > 0.0:
		return false
	return super._cast_skill()

func _physics_process(delta: float) -> void:
	if not dead and not dungeon_complete and not inventory_open:
		dodge_cooldown = maxf(0.0, dodge_cooldown - delta)
		if Input.is_action_just_pressed(&"carbon_dodge"):
			_start_dodge()
		if dodge_left > 0.0:
			if Input.is_action_just_pressed(&"carbon_inventory"):
				dodge_left = 0.0
				attack_left = 0.0
			else:
				# Keep the inherited movement and attack handling locked during the dash.
				attack_left = maxf(attack_left, delta + 0.02)
				player.move_and_collide(dodge_direction * DODGE_SPEED * minf(delta, dodge_left))
				player.position.x = clampf(player.position.x, -9.0, 9.0)
				player.position.z = clampf(player.position.z, -9.0, 9.0)
				dodge_distance = Vector2(player.position.x-dodge_origin.x, player.position.z-dodge_origin.z).length()
	super._physics_process(delta)
	if not inventory_open and not dead and not dungeon_complete:
		dodge_left = maxf(0.0, dodge_left - delta)
	dodge_label.text = "CTRL / ALT: Esquiva | " + ("Pronta" if dodge_cooldown <= 0.0 else "%.1fs" % dodge_cooldown)

func _update_enemy(delta: float) -> void:
	if target_hp <= 0 or dungeon_complete:
		danger_ring.visible = false
		return
	var data: Dictionary = WAVES[wave]
	var boss := wave == WAVES.size() - 1
	boss_enraged = boss and target_hp <= int(data["hp"]) / 2
	var offset := player.position - target.position
	offset.y = 0.0
	var distance := offset.length()
	var reach := 2.4 if boss else 1.75
	enemy_timer = maxf(0.0, enemy_timer - delta)
	danger_ring.visible = boss and enemy_state == "Preparando"
	enemy_material.albedo_color = Color(0.95,0.22,0.22) if enemy_state == "Preparando" else (Color(0.8,0.12,0.45) if boss_enraged else data["color"])
	if enemy_state == "Preparando":
		if enemy_timer <= 0.0:
			if distance <= reach and dodge_left > 0.0:
				dodged_hits += 1
				notice = "Esquiva perfeita!"
				notice_left = 1.5
			elif distance <= reach:
				var damage := maxi(2, int(data["damage"]) + (5 if boss_enraged else 0) - _defense())
				health = maxf(0.0, health - float(damage))
				enemy_hits += 1
				notice = "%s: -%d HP" % [data["name"], damage]
				notice_left = 1.5
				if health <= 0.0:
					dead = true
					notice = "Derrotado. R para reiniciar."
			enemy_state = "Recuperando"
			enemy_timer = 0.8 if boss_enraged else 1.2
		return
	if enemy_state == "Recuperando" and enemy_timer > 0.0:
		return
	if distance <= reach - 0.3:
		enemy_state = "Preparando"
		enemy_timer = float(data["windup"])
	elif distance < 7.0 or enemy_state == "Perseguindo" or enemy_state == "Recuperando":
		enemy_state = "Perseguindo"
		var speed := float(data["speed"]) + (0.65 if boss_enraged else 0.0)
		target.position += offset.normalized() * minf(speed * delta, maxf(0.0, distance - reach + 0.4))
	else:
		enemy_state = "Aguardando"
		target.position = target.position.move_toward(enemy_home, 1.5 * delta)
