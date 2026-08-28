// Unified-System-Protocol-Compliance-Validator.ts
// SAIA-Class 300 — deterministic protocol compliance validator.

export interface ProtocolPacket {
  packetId: string;
  engineId: string;
  protocolId: string;
  actionType: string;
  timestampIso: string;
}

export type ProtocolStatus =
  | "COMPLIANT"
  | "VIOLATION"
  | "UNKNOWN_PROTOCOL"
  | "TIMESTAMP_ERROR";

export interface ProtocolRuling {
  rulingId: string;
  packetId: string;
  status: ProtocolStatus;
  details: string;
  issuedAtIso: string;
  issuedByEngineId: string;
}

export interface ProtocolComplianceConfig {
  engineId: string;
  validProtocols: string[];
  protocolRules: Record<string, string[]>;
}

export class UnifiedSystemProtocolComplianceValidator {
  private readonly config: ProtocolComplianceConfig;

  constructor(config: ProtocolComplianceConfig) {
    this.config = config;
  }

  public evaluate(packet: ProtocolPacket): ProtocolRuling {
    const status = this.resolveStatus(packet);

    return {
      rulingId: this.generateRulingId(packet),
      packetId: packet.packetId,
      status,
      details: this.describe(status),
      issuedAtIso: new Date().toISOString(),
      issuedByEngineId: this.config.engineId,
    };
  }

  private resolveStatus(packet: ProtocolPacket): ProtocolStatus {
    if (!packet.timestampIso) return "TIMESTAMP_ERROR";

    if (!this.config.validProtocols.includes(packet.protocolId)) {
      return "UNKNOWN_PROTOCOL";
    }

    const rules = this.config.protocolRules[packet.protocolId] || [];
    if (!rules.includes(packet.actionType)) {
      return "VIOLATION";
    }

    return "COMPLIANT";
  }

  private describe(status: ProtocolStatus): string {
    switch (status) {
      case "COMPLIANT":
        return "Action complies with protocol rules.";
      case "VIOLATION":
        return "Action violates protocol requirements.";
      case "UNKNOWN_PROTOCOL":
        return "Protocol not recognized or unsupported.";
      case "TIMESTAMP_ERROR":
        return "Missing or invalid timestamp.";
    }
  }

  private generateRulingId(packet: ProtocolPacket): string {
    return `PROTOCOL-${this.config.engineId}-${packet.packetId}-${Date.now()}`;
  }
}

export const DEFAULT_PROTOCOL_COMPLIANCE_CONFIG: ProtocolComplianceConfig = {
  engineId: "Unified-System-Protocol-Compliance-Validator-Class-300",
  validProtocols: ["GOVERNANCE", "SAFETY", "STRUCTURAL", "TEMPORAL"],
  protocolRules: {
    GOVERNANCE: ["ISSUE_RULING", "FORWARD_PACKET"],
    SAFETY: ["ASSESS_RISK", "BLOCK_ACTION"],
    STRUCTURAL: ["VALIDATE_MAP", "CHECK_MOTIF"],
    TEMPORAL: ["VERIFY_PHASE", "CHECK_CAUSALITY"],
  },
};
