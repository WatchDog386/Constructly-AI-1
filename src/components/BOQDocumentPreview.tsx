// Centered HTML preview of the BOQ document — mirrors the Review & Export
// page tables, styled live by the BOQ Studio customization. Rendered as a
// stack of sharp-cornered A4 pages with real page breaks, like the document.
import { Fragment, type ReactNode } from "react";
import { BOQCustomization } from "@/types/boqCustomization";

interface ProjectInfo {
  title: string;
  companyName: string;
  clientName: string;
  clientEmail?: string;
  location: string;
  projectType: string;
  houseType?: string;
  region?: string;
  date: string;
  floors?: number;
  logoUrl?: string;
  companyTagline?: string;
  consultant?: string;
  contractor?: string;
  drawingReference?: string;
  boqReference?: string;
}

interface Props {
  quote: any;
  projectInfo: ProjectInfo;
  customization: BOQCustomization;
  profileName?: string;
}

const formatCurrency = (amount: number): string => {
  if (!amount || amount === 0) return "—";
  return new Intl.NumberFormat("en-KE", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatQuantity = (quantity: any): string => {
  if (quantity === null || quantity === undefined || quantity === "") return "—";
  const num = typeof quantity === "string" ? parseFloat(quantity) : quantity;
  if (isNaN(num)) return "—";
  return num % 1 === 0 ? num.toFixed(0) : num.toFixed(2);
};

// ---- Professional Cover Page Component ----
function CoverPage({
  quote,
  projectInfo,
  customization,
  profileName,
  Th,
  Td,
  headerStyle,
}: {
  quote: any;
  projectInfo: ProjectInfo;
  customization: BOQCustomization;
  profileName?: string;
  Th: React.FC<{ children: ReactNode; align?: "left" | "center" | "right"; width?: string }>;
  Td: React.FC<{ children: ReactNode; align?: "left" | "center" | "right"; bold?: boolean; width?: string }>;
  headerStyle: string;
}) {
  const themePrimary = customization.primary || "#3B82F6";
  const themeSecondary = customization.secondary || "#1E40AF";
  const brand = customization.branding;
  const measurementStandard = quote?.measurement_standard || "NRM2";
  const currency = quote?.currency || "KES (Kenyan Shilling)";
  const contractType = quote?.contract_type === "labor_only" ? "Labour Only" : "Full Contract (Materials + Labour)";
  const issueStatus = quote?.status === "draft" ? "DRAFT - For Tender" : quote?.status === "planning" ? "FOR PLANNING" : quote?.status === "completed" ? "CONSTRUCTION ISSUE" : "FOR TENDER";
  const revision = quote?.revision || "0";
  const revisionDate = quote?.updated_at ? new Date(quote.updated_at).toLocaleDateString("en-KE") : projectInfo.date;
  const preparedBy = profileName || projectInfo.companyName;
  const preparedDate = projectInfo.date;

  const statusColor = issueStatus.includes("DRAFT") ? "#f59e0b" : issueStatus.includes("PLANNING") ? "#3b82f6" : issueStatus.includes("CONSTRUCTION") ? "#10b981" : "#6b7280";

  const CompanyHeader = () => (
    headerStyle === "modern" ? (
      <div className="flex items-center gap-4 px-6 py-4" style={{ backgroundColor: themePrimary }}>
        {brand.showLogo &&
          (brand.logoUrl ? (
            <img src={brand.logoUrl} alt="Company logo" className="h-16 w-16 rounded-none bg-white object-contain p-1" />
          ) : brand.companyName && (
            <div className="flex h-16 w-16 items-center justify-center rounded-none text-2xl font-bold text-white" style={{ backgroundColor: themeSecondary }}>
              {brand.companyName.split(" ").map((w) => w[0]).join("").toUpperCase()}
            </div>
          ))}
        <div className="flex-1">
          <p className="text-xl font-bold text-white">{brand.companyName || projectInfo.companyName}</p>
          {brand.companyTagline && <p className="text-xs text-white/80">{brand.companyTagline}</p>}
          <p className="text-xs text-white/60 mt-1">Quantity Surveying & Cost Consultancy</p>
        </div>
      </div>
    ) : (
      <div className="flex items-center gap-4 border-b-2 border-gray-300 pb-4">
        {brand.showLogo &&
          (brand.logoUrl ? (
            <img src={brand.logoUrl} alt="Company logo" className="h-16 w-16 rounded-none bg-white object-contain" />
          ) : brand.companyName && (
            <div className="flex h-16 w-16 items-center justify-center rounded-none text-2xl font-bold text-white" style={{ backgroundColor: themePrimary }}>
              {brand.companyName.split(" ").map((w) => w[0]).join("").toUpperCase()}
            </div>
          ))}
        <div>
          <p className="text-xl font-bold text-gray-900">{brand.companyName || projectInfo.companyName}</p>
          {brand.companyTagline && <p className="text-sm text-gray-500">{brand.companyTagline}</p>}
          <p className="text-xs text-gray-400 mt-1">Quantity Surveying & Cost Consultancy</p>
        </div>
      </div>
    )
  );

  const RevisionHistory = () => (
    <div className="mb-6">
      <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Revision History</p>
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr style={{ backgroundColor: themeSecondary }}>
            <Th width="15%">Rev</Th>
            <Th width="20%" align="center">Date</Th>
            <Th align="left">Description</Th>
            <Th width="20%" align="center">Prepared By</Th>
            <Th width="20%" align="center">Checked By</Th>
            <Th width="20%" align="center">Approved By</Th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-gray-200">
            <Td align="center">{revision}</Td>
            <Td align="center">{revisionDate}</Td>
            <Td align="left">Initial BOQ preparation for tender</Td>
            <Td align="center">{preparedBy}</Td>
            <Td align="center">—</Td>
            <Td align="center">—</Td>
          </tr>
          {quote?.revision_history?.map((rev: any, i: number) => (
            <tr key={i} className="border-b border-gray-100">
              <Td align="center">{rev.revision}</Td>
              <Td align="center">{rev.date}</Td>
              <Td align="left">{rev.description}</Td>
              <Td align="center">{rev.prepared_by}</Td>
              <Td align="center">{rev.checked_by || "—"}</Td>
              <Td align="center">{rev.approved_by || "—"}</Td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const SignatureBlock = () => (
    <div className="mt-auto flex flex-col sm:flex-row gap-6 pt-6 border-t border-gray-300">
      <SigColumn label="Prepared by" name={preparedBy} role="Quantity Surveyor" date={preparedDate} />
      <SigColumn label="Checked by" name="________________________" role="Senior Quantity Surveyor" date="________________" borderLeft />
      <SigColumn label="Approved by" name="________________________" role="Director / Partner" date="________________" borderLeft />
    </div>
  );

  const FooterNotice = () => (
    <div className="mt-4 pt-4 border-t border-gray-200 text-center text-[10px] text-gray-400">
      <p className="font-medium mb-1">CONFIDENTIAL</p>
      <p>This document is prepared for the sole use of the named client and their authorised representatives. Unauthorised reproduction or distribution is prohibited.</p>
      <p className="mt-1">{brand.companyName || projectInfo.companyName} · {brand.footerText || "Valid for 30 days from date of issue"}</p>
    </div>
  );

  return (
    <div className="flex flex-col h-full">
      <CompanyHeader />

      <div className="my-8 text-center">
        <div className="inline-block px-6 py-3 font-bold tracking-widest text-white text-sm" style={{ backgroundColor: themePrimary }}>
          BILL OF QUANTITIES
        </div>
        <p className="mt-2 text-xs uppercase tracking-[4px] text-gray-500">Prepared in accordance with {measurementStandard}</p>
        <p className="mt-1 text-xs uppercase tracking-[2px] text-gray-400">{currency}</p>
      </div>

      <div className="mb-6 text-center">
        <span className="inline-block px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-white rounded" style={{ backgroundColor: statusColor }}>
          {issueStatus}
        </span>
      </div>

      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">PROJECT DETAILS</p>
        <table className="w-full border-collapse text-sm">
          <tbody>
            <tr className="border-b border-gray-200">
              <Td align="left" width="30%" bold>Project Name</Td>
              <Td align="left">{projectInfo.title || "—"}</Td>
              <Td align="left" width="30%" bold>Client</Td>
              <Td align="left">{projectInfo.clientName || "—"}</Td>
            </tr>
            <tr className="border-b border-gray-200">
              <Td align="left" bold>Location</Td>
              <Td align="left">{projectInfo.location || "—"}{projectInfo.region ? `, ${projectInfo.region}` : ""}</Td>
              <Td align="left" bold>Project Type / House Type</Td>
              <Td align="left">{projectInfo.projectType || "—"}{projectInfo.houseType ? ` / ${projectInfo.houseType}` : ""}</Td>
            </tr>
            <tr className="border-b border-gray-200">
              <Td align="left" bold>Floors</Td>
              <Td align="left">{projectInfo.floors || 1}</Td>
              <Td align="left" bold>Contract Type</Td>
              <Td align="left">{contractType}</Td>
            </tr>
            <tr className="border-b border-gray-200">
              <Td align="left" bold>Measurement Standard</Td>
              <Td align="left">{measurementStandard}</Td>
              <Td align="left" bold>Currency</Td>
              <Td align="left">{currency.replace(" (Kenyan Shilling)", "")}</Td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">REFERENCES</p>
          <div className="space-y-1 text-sm">
            {projectInfo.boqReference && <RefLine label="BOQ Ref:" value={projectInfo.boqReference} mono />}
            {projectInfo.drawingReference && <RefLine label="Dwg Ref:" value={projectInfo.drawingReference} mono />}
            {quote?.tender_reference && <RefLine label="Tender Ref:" value={quote.tender_reference} mono />}
          </div>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">DOCUMENT CONTROL</p>
          <div className="space-y-1 text-sm">
            <RefLine label="Revision:" value={revision} mono />
            <RefLine label="Date:" value={revisionDate} />
            <RefLine label="Prepared:" value={preparedDate} />
          </div>
        </div>
      </div>

      {(projectInfo.consultant || projectInfo.contractor) && (
        <div className="mb-6 grid grid-cols-2 gap-6">
          {projectInfo.consultant && (
            <div className="p-3 border-l-4" style={{ borderLeftColor: "#3b82f6" }}>
              <p className="text-xs font-bold uppercase tracking-wider text-blue-700 mb-1">Consultant</p>
              <p className="text-sm font-medium text-gray-900">{projectInfo.consultant}</p>
            </div>
          )}
          {projectInfo.contractor && (
            <div className="p-3 border-l-4" style={{ borderLeftColor: "#10b981" }}>
              <p className="text-xs font-bold uppercase tracking-wider text-green-700 mb-1">Contractor</p>
              <p className="text-sm font-medium text-gray-900">{projectInfo.contractor}</p>
            </div>
          )}
        </div>
      )}

      <RevisionHistory />
      <SignatureBlock />
      <FooterNotice />
    </div>
  );
}

function DetailCard({ label, value, subValue, themeColor }: { label: string; value: string; subValue?: string; themeColor: string }) {
  return (
    <div className="rounded-lg p-4" style={{ backgroundColor: `${themeColor}10`, border: `1px solid ${themeColor}30` }}>
      <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">{label}</p>
      <p className="text-lg font-bold text-gray-900">{value}</p>
      {subValue && <p className="text-sm text-gray-500 mt-1">{subValue}</p>}
    </div>
  );
}

function SimpleCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg p-3 bg-gray-50 border border-gray-200">
      <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">{label}</p>
      <p className="text-sm font-medium text-gray-900">{value}</p>
    </div>
  );
}

function RefLine({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex gap-2">
      <span className="font-medium text-gray-700 w-28">{label}</span>
      <span className={`text-gray-900 ${mono ? "font-mono" : ""}`}>{value}</span>
    </div>
  );
}

function SigColumn({ label, name, role, date, borderLeft }: { label: string; name: string; role: string; date: string; borderLeft?: boolean }) {
  return (
    <div className="flex-1 space-y-1" style={{ borderLeft: borderLeft ? "1px solid #e5e7eb" : "none", paddingLeft: borderLeft ? "1.5rem" : 0 }}>
      <p className="text-xs font-bold uppercase tracking-wider text-gray-500">{label}</p>
      <div className="h-12 border-b border-gray-300 flex items-end">
        <span className="text-sm font-medium text-gray-900">{name}</span>
      </div>
      <p className="text-xs text-gray-400">{role}</p>
      <p className="text-xs text-gray-400">Date: {date}</p>
    </div>
  );
}

// ---- Main Component ----
export default function BOQDocumentPreview({ quote, projectInfo, customization, profileName }: Props) {
  const themePrimary = customization.primary || "#3B82F6";
  const themeSecondary = customization.secondary || "#1E40AF";
  const clientExport = customization.isClientExport;
  const show = (key: keyof BOQCustomization["sections"]) => customization.sections[key];
  const brand = customization.branding;
  const headerStyle = customization.headerStyle || "classic";
  const compact = customization.tableStyle === "compact";
  const striped = customization.tableStyle === "striped";
  const fontBase = customization.fontSize === "small" ? 12 : customization.fontSize === "large" ? 15 : 13.5;
  const cell = compact ? "px-2 py-1" : "px-3 py-2";

  const boqSections: any[] = Array.isArray(quote?.boq_data)
    ? quote.boq_data.filter((s: any) => Array.isArray(s.items) && s.items.length > 0)
    : [];
  const prelims: any[] = Array.isArray(quote?.preliminaries) ? quote.preliminaries : [];
  const equipment: any[] = Array.isArray(quote?.equipment) ? quote.equipment : [];
  const services: any[] = Array.isArray(quote?.services) ? quote.services : [];
  const subs: any[] = Array.isArray(quote?.subcontractors) ? quote.subcontractors : [];
  const addons: any[] = Array.isArray(quote?.addons) ? quote.addons : [];

  const sectionTotal = (items: any[]) =>
    items.reduce((sum, i) => sum + (i.isHeader ? 0 : Number(i.amount) || 0), 0);
  const prelimTotal = prelims.reduce((sum, c) => sum + sectionTotal(c.items || []), 0);
  const grandTotal = Number(quote?.total_amount) || prelimTotal + boqSections.reduce((s, sec) => s + sectionTotal(sec.items), 0);

  const Bar = ({ children }: { children: ReactNode }) => (
    <div className="px-4 py-2 text-sm font-bold tracking-wide text-white" style={{ backgroundColor: themePrimary }}>
      {children}
    </div>
  );

  const Th = ({ children, align = "center", width }: { children: ReactNode; align?: "left" | "center" | "right"; width?: string }) => (
    <th className={`${cell} text-[11px] font-bold uppercase tracking-wider text-white`} style={{ backgroundColor: themeSecondary, textAlign: align, width }}>
      {children}
    </th>
  );

  const Td = ({ children, align = "center", bold = false, width }: { children: ReactNode; align?: "left" | "center" | "right"; bold?: boolean; width?: string }) => (
    <td className={`${cell} border-b border-gray-100 text-gray-700 ${bold ? "font-bold" : ""}`} style={{ textAlign: align, width }}>
      {children}
    </td>
  );

  const LogoMark = ({ size = "h-12 w-12 text-lg" }: { size?: string }) =>
    brand.logoUrl ? (
      <img src={brand.logoUrl} alt="Company logo" className={`${size} rounded-none bg-white object-contain`} />
    ) : brand.companyName ? (
      <div className={`${size} flex items-center justify-center font-bold text-white`} style={{ backgroundColor: themePrimary }}>
        {brand.companyName.split(" ").map((w) => w[0]).join("").toUpperCase()}
      </div>
    ) : null;

  const FullCompanyHeader = () =>
    headerStyle === "modern" ? (
      <div className="flex items-center gap-3 px-6 py-4 -mx-6 -mt-8 mb-6" style={{ backgroundColor: themePrimary }}>
        {brand.showLogo && <LogoMark />}
        <div>
          <p className="text-xl font-bold text-white">{brand.companyName || projectInfo.companyName}</p>
          {brand.companyTagline && <p className="text-xs text-white/80">{brand.companyTagline}</p>}
        </div>
      </div>
    ) : (
      <div className="mb-6 flex items-center gap-3 border-b border-gray-200 pb-4">
        {brand.showLogo && <LogoMark />}
        <div>
          <p className="text-xl font-bold text-gray-900">{brand.companyName || projectInfo.companyName}</p>
          {brand.companyTagline && <p className="text-xs text-gray-500">{brand.companyTagline}</p>}
        </div>
      </div>
    );

  const SlimHeader = () => (
    <div className="mb-4 flex items-center gap-2 border-b-2 pb-2" style={{ borderColor: themePrimary }}>
      {brand.showLogo && <LogoMark size="h-7 w-7 text-[10px]" />}
      <span className="truncate text-sm font-bold text-gray-900">{brand.companyName || projectInfo.title}</span>
      <span className="ml-auto shrink-0 text-[11px] text-gray-400">{projectInfo.clientName}</span>
    </div>
  );

  // ---- Page bodies ----
  const prelimsBody = (
    <>
      <Bar>PRELIMINARIES</Bar>
      <table className="mt-2 w-full border-collapse">
        <thead>
          <tr>
            <Th width="12%">Item</Th>
            <Th align="left">Description</Th>
            <Th align="right" width="22%">Amount (KSh)</Th>
          </tr>
        </thead>
        <tbody>
          {prelims.map((cat: any, ci: number) => (
            <Fragment key={`c-${ci}`}>
              <tr>
                <td colSpan={3} className={`${cell} bg-gray-100 text-[13px] font-bold text-gray-800`}>{cat.title}</td>
              </tr>
              {(cat.items || []).map((item: any, ii: number) =>
                item.isHeader ? (
                  <tr key={`h-${ci}-${ii}`}>
                    <td colSpan={3} className={`${cell} bg-gray-50 text-[13px] font-bold text-gray-700`}>{item.description}</td>
                  </tr>
                ) : (
                  <tr key={`i-${ci}-${ii}`} className={striped && ii % 2 === 1 ? "bg-gray-50/70" : ""}>
                    <Td>{item.itemNo}</Td>
                    <Td align="left">{item.description}</Td>
                    <Td align="right">{formatCurrency(item.amount)}</Td>
                  </tr>
                ),
              )}
            </Fragment>
          ))}
          <tr>
            <Td align="left" bold>TOTAL FOR PRELIMINARIES:</Td>
            <td />
            <Td align="right" bold>{formatCurrency(prelimTotal)}</Td>
          </tr>
        </tbody>
      </table>
    </>
  );

  const boqPageBody = (section: any) => (
    <>
      <Bar>{section.title}</Bar>
      <table className="mt-2 w-full border-collapse">
        <thead>
          <tr>
            <Th width="10%">Item</Th>
            <Th align="left">Description</Th>
            <Th width="8%">Unit</Th>
            <Th width="10%">Qty</Th>
            <Th align="right" width="13%">Rate</Th>
            <Th align="right" width="14%">Amount</Th>
          </tr>
        </thead>
        <tbody>
          {(section.items || []).map((item: any, ii: number) =>
            item.isHeader ? (
              <tr key={ii}>
                <td colSpan={6} className={`${cell} bg-gray-100 text-[13px] font-bold text-gray-800`}>{item.description}</td>
              </tr>
            ) : (
              <tr key={ii} className={striped && ii % 2 === 1 ? "bg-gray-50/70" : ""}>
                <Td>{item.itemNo}</Td>
                <Td align="left">{item.description}</Td>
                <Td>{item.unit}</Td>
                <Td>{formatQuantity(item.quantity)}</Td>
                <Td align="right">{formatCurrency(item.rate)}</Td>
                <Td align="right">{formatCurrency(item.amount)}</Td>
              </tr>
            ),
          )}
        </tbody>
      </table>
      <p className="mt-1 bg-gray-100 px-3 py-1.5 text-right text-[13px] font-bold text-gray-800">
        TOTAL FOR {String(section.title || "").toUpperCase().replace("ELEMENT ", "")}: {formatCurrency(sectionTotal(section.items || []))}
      </p>
    </>
  );

  const simpleTablePage = (title: string, head: string, rows: ReactNode) => (
    <>
      <Bar>{title}</Bar>
      <table className="mt-2 w-full border-collapse">
        <thead>
          <tr>
            <Th align="left">{head}</Th>
            <Th align="right" width="30%">Cost (KSh)</Th>
          </tr>
        </thead>
        <tbody>{rows}</tbody>
      </table>
    </>
  );

  const summaryBody = (
    <>
      <Bar>COST BREAKDOWN</Bar>
      <table className="mt-2 w-full border-collapse">
        <tbody>
          {prelimTotal > 0 && <tr><Td align="left">Preliminaries</Td><Td align="right" width="30%">{formatCurrency(prelimTotal)}</Td></tr>}
          {boqSections.map((s: any, i: number) => (
            <tr key={i}><Td align="left">{s.title}</Td><Td align="right" width="30%">{formatCurrency(sectionTotal(s.items || []))}</Td></tr>
          ))}
          {Number(quote?.labor_cost) > 0 && <tr><Td align="left">Labour</Td><Td align="right">{formatCurrency(quote.labor_cost)}</Td></tr>}
          {Number(quote?.overhead_amount) > 0 && <tr><Td align="left">Overhead</Td><Td align="right">{formatCurrency(quote.overhead_amount)}</Td></tr>}
          {Number(quote?.contingency_amount) > 0 && <tr><Td align="left">Contingency</Td><Td align="right">{formatCurrency(quote.contingency_amount)}</Td></tr>}
          {!clientExport && Number(quote?.profit_amount) > 0 && <tr><Td align="left">Profit</Td><Td align="right">{formatCurrency(quote.profit_amount)}</Td></tr>}
          {!clientExport && Number(quote?.transport_costs) > 0 && <tr><Td align="left">Transport</Td><Td align="right">{formatCurrency(quote.transport_costs)}</Td></tr>}
        </tbody>
      </table>
      <div className="mt-2 flex items-center justify-between px-4 py-3 text-base font-bold text-white" style={{ backgroundColor: themePrimary }}>
        <span>GRAND TOTAL</span>
        <span>KSh {formatCurrency(grandTotal)}</span>
      </div>

      {show("additionalCostDetails") && (
        <div className="mt-4">
          <Bar>ADDITIONAL COST DETAILS</Bar>
          <table className="mt-2 w-full border-collapse">
            <tbody>
              <tr><Td align="left">Contract type</Td><Td align="right" width="30%">{quote?.contract_type === "labor_only" ? "Labor Only" : "Full Contract"}</Td></tr>
              {Number(quote?.permit_cost) > 0 && <tr><Td align="left">Permits</Td><Td align="right">{formatCurrency(quote.permit_cost)}</Td></tr>}
              {Number(quote?.unknown_contingency_amount) > 0 && <tr><Td align="left">Unknown unknowns reserve</Td><Td align="right">{formatCurrency(quote.unknown_contingency_amount)}</Td></tr>}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-3 text-[11px] text-gray-500">
        • All amounts in Kenyan Shillings (KES) • Valid for 30 days from {projectInfo.date || "date of issue"}
        {brand.footerText ? ` • ${brand.footerText}` : ""}
      </p>
    </>
  );

  // ---- Assemble discrete pages (real page breaks) ----
  const pages: { id: string; body: ReactNode }[] = [];
  if (show("coverPage")) pages.push({ id: "cover", body: <CoverPage quote={quote} projectInfo={projectInfo} customization={customization} profileName={profileName} Th={Th} Td={Td} headerStyle={headerStyle} /> });
  if (show("preliminaries") && prelims.length > 0) pages.push({ id: "prelims", body: prelimsBody });
  if (show("boqTables")) boqSections.forEach((s: any, i: number) => pages.push({ id: `boq-${i}`, body: boqPageBody(s) }));
  if (show("equipment") && !clientExport && equipment.length > 0) pages.push({ id: "equipment", body: simpleTablePage("EQUIPMENT SUMMARY", "Equipment", equipment.map((e: any, i: number) => <tr key={i} className={striped && i % 2 === 1 ? "bg-gray-50/70" : ""}><Td align="left">{e.name}</Td><Td align="right">{formatCurrency(e.total_cost)}</Td></tr>)) });
  if (show("services") && services.length > 0) pages.push({ id: "services", body: simpleTablePage("ADDITIONAL SERVICES", "Service", services.map((s: any, i: number) => <tr key={i} className={striped && i % 2 === 1 ? "bg-gray-50/70" : ""}><Td align="left">{s.name}</Td><Td align="right">{formatCurrency(s.price)}</Td></tr>)) });
  if (show("subcontractors") && !clientExport && subs.length > 0) pages.push({ id: "subs", body: simpleTablePage("SUBCONTRACTORS", "Subcontractor", subs.map((s: any, i: number) => <tr key={i} className={striped && i % 2 === 1 ? "bg-gray-50/70" : ""}><Td align="left">{s.name}</Td><Td align="right">{formatCurrency(s.total)}</Td></tr>)) });
  if (show("addons") && addons.length > 0) pages.push({ id: "addons", body: simpleTablePage("ADDITIONAL ITEMS", "Item", addons.map((a: any, i: number) => <tr key={i} className={striped && i % 2 === 1 ? "bg-gray-50/70" : ""}><Td align="left">{a.name}</Td><Td align="right">{formatCurrency(a.price)}</Td></tr>)) });
  if (show("costSummary")) pages.push({ id: "summary", body: summaryBody });
  (customization.customPages || []).forEach((p) => pages.push({ id: p.id, body: (<><Bar>{p.title.toUpperCase()}</Bar><p className="mt-2 whitespace-pre-wrap text-[13px] leading-relaxed text-gray-600">{p.content || "No content yet."}</p></>) }));

  if (pages.length === 0) pages.push({ id: "empty", body: <p className="py-16 text-center text-sm text-gray-400">No BOQ items yet — build the quote first, then style it here.</p> });

  return (
    <div className="mx-auto w-full max-w-[210mm] space-y-6">
      {pages.map((p, i) => {
        const isCoverPage = i === 0 && p.id === "cover";
        return (
          <section key={p.id} className="flex min-h-[260mm] flex-col bg-white px-6 py-8 text-gray-900 shadow-[0_24px_60px_rgba(0,0,0,0.18)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.55)] sm:px-10 break-after-page last:break-after-auto" style={{ fontSize: fontBase, borderRadius: 0 }}>
            {!isCoverPage && (i === 0 ? <FullCompanyHeader /> : <SlimHeader />)}
            <div className="flex-1">{p.body}</div>
            {brand.showFooter && (
              <div className="mt-6 flex items-center justify-between gap-2 border-t border-gray-200 pt-3 text-[11px] text-gray-400">
                <span className="truncate">{brand.footerText || projectInfo.title}</span>
                <span className="shrink-0">Page {i + 1} of {pages.length}</span>
                <span className="truncate text-right">{projectInfo.clientName}</span>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}