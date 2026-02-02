const { fields, sensitiveKeys } = require("../config/fields");

function escapeString(value) {
  return value.replace(/\\/g, "\\\\").replace(/"/g, "\\\"");
}

function buildTfvars(input) {
  const lines = [];

  for (const field of fields) {
    const rawValue = input[field.key];

    if (field.type === "bool") {
      const boolValue = String(rawValue).toLowerCase() === "true" ? "true" : "false";
      lines.push(`${field.key} = ${boolValue}`);
      continue;
    }

    if (field.type === "heredoc") {
      if (rawValue && String(rawValue).trim() !== "") {
        lines.push(`${field.key} = <<-EOT`);
        lines.push(String(rawValue).replace(/\r\n/g, "\n"));
        lines.push("EOT");
      } else {
        lines.push(`${field.key} = ""`);
      }
      continue;
    }

    const value = rawValue === undefined ? "" : String(rawValue);
    lines.push(`${field.key} = "${escapeString(value)}"`);
  }

  return `${lines.join("\n")}\n`;
}

function parseTfvars(text) {
  const result = {};
  const lines = text.split(/\r?\n/);

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i].trim();
    if (!line || line.startsWith("#")) {
      continue;
    }

    const heredocMatch = line.match(/^(\w+)\s*=\s*<<-EOT$/);
    if (heredocMatch) {
      const key = heredocMatch[1];
      const buffer = [];
      i += 1;
      while (i < lines.length && lines[i].trim() !== "EOT") {
        buffer.push(lines[i]);
        i += 1;
      }
      result[key] = buffer.join("\n");
      continue;
    }

    const match = line.match(/^(\w+)\s*=\s*(.+)$/);
    if (!match) {
      continue;
    }

    const key = match[1];
    const raw = match[2].trim();
    if (raw === "true" || raw === "false") {
      result[key] = raw;
    } else if (raw.startsWith("\"") && raw.endsWith("\"")) {
      result[key] = raw
        .slice(1, -1)
        .replace(/\\\"/g, "\"")
        .replace(/\\\\/g, "\\");
    } else {
      result[key] = raw;
    }
  }

  return result;
}

function sanitizeValues(values, includeSecrets) {
  const sanitized = {};
  const input = values || {};

  for (const field of fields) {
    if (!includeSecrets && sensitiveKeys.has(field.key)) {
      continue;
    }
    if (Object.prototype.hasOwnProperty.call(input, field.key)) {
      sanitized[field.key] = input[field.key];
    }
  }

  return sanitized;
}

module.exports = {
  buildTfvars,
  parseTfvars,
  sanitizeValues
};
