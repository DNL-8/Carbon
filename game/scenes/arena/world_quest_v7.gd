extends RefCounted
const PATH := "user://carbon_world_v7.cfg"
const VILLAGE := "res://scenes/arena/world_v7.tscn"
const DUNGEON := "res://scenes/arena/world_dungeon_v7.tscn"
enum Stage { NOT_STARTED, ACCEPTED, READY, COMPLETE }

static func load_stage(path: String = PATH) -> int:
	if not FileAccess.file_exists(path):
		return Stage.NOT_STARTED
	var cfg := ConfigFile.new()
	if cfg.load(path) != OK or cfg.get_value("quest", "version", 0) != 1:
		return -1
	var stage: Variant = cfg.get_value("quest", "stage", -1)
	if not stage is int or stage < 0 or stage > 3:
		return -1
	return stage

static func advance(expected: int, next: int, path: String = PATH) -> bool:
	if next != expected + 1 or next > Stage.COMPLETE or expected < Stage.NOT_STARTED or load_stage(path) != expected:
		return false
	var cfg := ConfigFile.new()
	cfg.set_value("quest", "version", 1)
	cfg.set_value("quest", "stage", next)
	var temp := path + ".tmp"
	if cfg.save(temp) != OK:
		return false
	return DirAccess.rename_absolute(ProjectSettings.globalize_path(temp), ProjectSettings.globalize_path(path)) == OK
