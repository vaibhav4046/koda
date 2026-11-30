/** Big proof capsule for a real, API-sourced number. Only the lead capsule in a row gets the neon fill. */
export default function ProofCapsule({ value, label, isLead = false }: { value: string; label: string; isLead?: boolean }) {
  return (
    <li className={`proof ${isLead ? "" : "proof-quiet"}`}>
      <span className="proof-value">{value}</span>
      <span className="proof-label">{label}</span>
    </li>
  );
}
