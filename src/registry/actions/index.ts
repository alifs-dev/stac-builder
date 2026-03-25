// ============================================================
// STAC BUILDER — Action Schemas
// Source: docs.stac.dev/actions
// ============================================================

import type { SchemaField } from "../../types";
import { F } from "../field-factory";
import { NAV_STYLE, ACTION_TYPES, HTTP_METHODS } from "../styles/enums";

// ─── Navigate Action ─────────────────────────────────────────
// docs.stac.dev/actions/navigate
export const navigateActionSchema = (prefix: string, label: string): SchemaField =>
  F.g(label, [
    F.s(`${prefix}.actionType`,       "Action Type",      [...ACTION_TYPES]),
    F.s(`${prefix}.navigationStyle`,  "Nav Style",        [...NAV_STYLE]),
    F.t(`${prefix}.routeName`,        "Route Name"),
    F.t(`${prefix}.assetPath`,        "Asset Path"),
    F.t(`${prefix}.widgetJson`,       "Widget JSON (inline)"),
    F.g("Request", [
      F.t(`${prefix}.request.url`,    "URL"),
      F.s(`${prefix}.request.method`, "Method",           [...HTTP_METHODS]),
      F.t(`${prefix}.request.headers`,"Headers (JSON)"),
      F.t(`${prefix}.request.body`,   "Body (JSON)"),
    ]),
    F.t(`${prefix}.result`,           "Result (JSON)"),
    F.t(`${prefix}.arguments`,        "Arguments (JSON)"),
  ]);

// ─── SnackBar Action ──────────────────────────────────────────
// docs.stac.dev/actions/snack_bar
export const snackBarActionSchema = (prefix: string, label: string): SchemaField =>
  F.g(label, [
    F.s(`${prefix}.actionType`,       "Action Type",      [...ACTION_TYPES]),
    F.t(`${prefix}.message`,          "Message"),
    F.t(`${prefix}.backgroundColor`,  "Background Color"),
    F.n(`${prefix}.duration`,         "Duration (ms)"),
    F.s(`${prefix}.behavior`,         "Behavior",         ["fixed","floating"]),
    F.t(`${prefix}.action.label`,     "Action Label"),
  ]);

// ─── SetValue Action ─────────────────────────────────────────
// docs.stac.dev/actions/set_value
export const setValueActionSchema = (prefix: string, label: string): SchemaField =>
  F.g(label, [
    F.s(`${prefix}.actionType`,  "Action Type",   [...ACTION_TYPES]),
    F.t(`${prefix}.key`,         "State Key"),
    F.t(`${prefix}.value`,       "Value"),
  ]);

// ─── Dialog Action ────────────────────────────────────────────
// docs.stac.dev/actions/dialog
export const dialogActionSchema = (prefix: string, label: string): SchemaField =>
  F.g(label, [
    F.s(`${prefix}.actionType`,   "Action Type", [...ACTION_TYPES]),
    F.t(`${prefix}.title`,        "Title"),
    F.t(`${prefix}.content`,      "Content"),
    F.t(`${prefix}.confirmText`,  "Confirm Text"),
    F.t(`${prefix}.cancelText`,   "Cancel Text"),
  ]);

// ─── Delay Action ─────────────────────────────────────────────
// docs.stac.dev/actions/delay_action
export const delayActionSchema = (prefix: string, label: string): SchemaField =>
  F.g(label, [
    F.s(`${prefix}.actionType`, "Action Type", [...ACTION_TYPES]),
    F.n(`${prefix}.milliseconds`, "Delay (ms)"),
  ]);

// ─── None Action ─────────────────────────────────────────────
// docs.stac.dev/actions/none
export const noneActionSchema = (prefix: string, label: string): SchemaField =>
  F.g(label, [
    F.s(`${prefix}.actionType`, "Action Type", [...ACTION_TYPES]),
  ]);

// ─── Generic action field (shorthand) ───────────────────────
// Used when we want a compact single-group action selector
export const actionSchema = navigateActionSchema;

// ─── Network Request Action ───────────────────────────────────
// docs.stac.dev/actions/network_request
export const networkRequestSchema = (prefix: string, label: string): SchemaField =>
  F.g(label, [
    F.s(`${prefix}.actionType`, "Action Type",   [...ACTION_TYPES]),
    F.t(`${prefix}.url`,        "URL"),
    F.s(`${prefix}.method`,     "Method",        [...HTTP_METHODS]),
    F.t(`${prefix}.headers`,    "Headers (JSON)"),
    F.t(`${prefix}.body`,       "Body (JSON)"),
    F.t(`${prefix}.resultKey`,  "Result State Key"),
  ]);

// ─── Form Validate Action ────────────────────────────────────
// docs.stac.dev/actions/form_validate
export const formValidateSchema = (prefix: string, label: string): SchemaField =>
  F.g(label, [
    F.s(`${prefix}.actionType`, "Action Type",     [...ACTION_TYPES]),
    F.t(`${prefix}.formKey`,    "Form Key"),
    F.t(`${prefix}.onValid`,    "On Valid (action JSON)"),
    F.t(`${prefix}.onInvalid`,  "On Invalid (action JSON)"),
  ]);

// ─── Modal Bottom Sheet Action ───────────────────────────────
// docs.stac.dev/actions/modal_bottom_sheet
export const modalBottomSheetSchema = (prefix: string, label: string): SchemaField =>
  F.g(label, [
    F.s(`${prefix}.actionType`,  "Action Type",  [...ACTION_TYPES]),
    F.b(`${prefix}.isScrollControlled`, "Scroll Controlled"),
    F.b(`${prefix}.isDismissible`,       "Dismissible"),
    F.c(`${prefix}.backgroundColor`,     "Background Color"),
    F.n(`${prefix}.elevation`,           "Elevation"),
  ]);

// ─── Multi Action ────────────────────────────────────────────
// docs.stac.dev/actions/multi_action
export const multiActionSchema = (prefix: string, label: string): SchemaField =>
  F.g(label, [
    F.s(`${prefix}.actionType`, "Action Type", [...ACTION_TYPES]),
    F.t(`${prefix}.actions`,    "Actions (JSON array)"),
  ]);
