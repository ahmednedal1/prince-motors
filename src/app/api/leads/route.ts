import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { appendLocalLead } from "@/lib/admin/store";

type LeadType =
  | "vehicle_inquiry"
  | "financing_application"
  | "sell_car"
  | "test_drive"
  | "service_booking"
  | "contact";

function isUuid(val: unknown): val is string {
  return (
    typeof val === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      val
    )
  );
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const type = body?.type as LeadType | undefined;
    const payload = body?.payload as Record<string, unknown> | undefined;

    if (!type || !payload || typeof payload !== "object") {
      return NextResponse.json(
        { ok: false, error: "Invalid submission payload." },
        { status: 400 }
      );
    }

    const supabase = await getSupabaseServerClient();
    const referenceId = `PM-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

    if (!supabase) {
      // Persist directly to local studio store so leads show live in /admin CRM
      await appendLocalLead(type, payload);
      return NextResponse.json({
        ok: true,
        persisted: "local",
        referenceId,
        message:
          "Your request has been received by the Prince Motors concierge team.",
      });
    }

    let tableName = "";
    let record: Record<string, unknown> = {};

    switch (type) {
      case "vehicle_inquiry":
        tableName = "vehicle_inquiries";
        record = {
          vehicle_id: isUuid(payload.vehicleId) ? payload.vehicleId : null,
          vehicle_title: String(payload.vehicleTitle || "Showroom Vehicle"),
          vehicle_vin: payload.vehicleVin ? String(payload.vehicleVin) : null,
          vehicle_stock: payload.vehicleStock
            ? String(payload.vehicleStock)
            : null,
          full_name: String(payload.fullName || "").trim(),
          email: String(payload.email || "").trim(),
          phone: String(payload.phone || "").trim(),
          comments: payload.comments ? String(payload.comments).trim() : null,
          preferred_contact: String(payload.preferredContact || "phone"),
        };
        break;

      case "financing_application":
        tableName = "financing_applications";
        record = {
          vehicle_type: String(payload.vehicleType || "SUV / Crossover"),
          desired_vehicle: payload.desiredVehicle
            ? String(payload.desiredVehicle)
            : null,
          desired_vin: payload.desiredVin ? String(payload.desiredVin) : null,
          monthly_budget: String(payload.monthlyBudget || "$400 - $600 / mo"),
          has_trade_in: Boolean(payload.hasTradeIn),
          trade_in_details: payload.tradeInDetails
            ? String(payload.tradeInDetails)
            : null,
          credit_score_band: String(payload.creditScoreBand || "Good (660-724)"),
          employment_status: String(payload.employmentStatus || "Full-Time"),
          monthly_income: payload.monthlyIncome
            ? Number(payload.monthlyIncome)
            : null,
          employer_name: payload.employerName
            ? String(payload.employerName)
            : null,
          employment_duration: payload.employmentDuration
            ? String(payload.employmentDuration)
            : null,
          residence_type: String(payload.residenceType || "Rent"),
          monthly_housing_payment: payload.monthlyHousingPayment
            ? Number(payload.monthlyHousingPayment)
            : null,
          city: String(payload.city || "Mississauga"),
          province: String(payload.province || "Ontario"),
          postal_code: payload.postalCode ? String(payload.postalCode) : null,
          first_name: String(payload.firstName || "").trim(),
          last_name: String(payload.lastName || "").trim(),
          email: String(payload.email || "").trim(),
          phone: String(payload.phone || "").trim(),
          date_of_birth: payload.dateOfBirth
            ? String(payload.dateOfBirth)
            : null,
          consent_credit_check: Boolean(payload.consentCreditCheck ?? true),
        };
        break;

      case "sell_car":
        tableName = "sell_car_requests";
        record = {
          full_name: String(payload.fullName || "").trim(),
          email: String(payload.email || "").trim(),
          phone: String(payload.phone || "").trim(),
          year: Number(payload.year || 2022),
          make: String(payload.make || "").trim(),
          model: String(payload.model || "").trim(),
          mileage: Number(payload.mileage || 0),
          vin: payload.vin ? String(payload.vin).trim() : null,
          vehicle_notes: payload.vehicleNotes
            ? String(payload.vehicleNotes).trim()
            : null,
          photo_urls: Array.isArray(payload.photoUrls) ? payload.photoUrls : [],
        };
        break;

      case "test_drive":
        tableName = "test_drive_bookings";
        record = {
          vehicle_id: isUuid(payload.vehicleId) ? payload.vehicleId : null,
          vehicle_title: String(payload.vehicleTitle || "Selected Vehicle"),
          vehicle_vin: payload.vehicleVin ? String(payload.vehicleVin) : null,
          full_name: String(payload.fullName || "").trim(),
          email: String(payload.email || "").trim(),
          phone: String(payload.phone || "").trim(),
          preferred_date: String(
            payload.preferredDate || new Date().toISOString().slice(0, 10)
          ),
          preferred_time: String(payload.preferredTime || "2:00 PM"),
          comments: payload.comments ? String(payload.comments).trim() : null,
        };
        break;

      case "service_booking":
        tableName = "service_bookings";
        record = {
          full_name: String(payload.fullName || "").trim(),
          email: String(payload.email || "").trim(),
          phone: String(payload.phone || "").trim(),
          vehicle_year: payload.vehicleYear ? Number(payload.vehicleYear) : null,
          vehicle_make: String(payload.vehicleMake || "").trim(),
          vehicle_model: String(payload.vehicleModel || "").trim(),
          selected_services: Array.isArray(payload.selectedServices)
            ? payload.selectedServices
            : [],
          estimated_total: Number(payload.estimatedTotal || 0),
          preferred_date: payload.preferredDate
            ? String(payload.preferredDate)
            : null,
          preferred_time: payload.preferredTime
            ? String(payload.preferredTime)
            : null,
          notes: payload.notes ? String(payload.notes).trim() : null,
        };
        break;

      case "contact":
        tableName = "contact_messages";
        record = {
          full_name: String(payload.fullName || "").trim(),
          email: String(payload.email || "").trim(),
          phone: String(payload.phone || "").trim(),
          subject: String(payload.subject || "General Inquiry"),
          message: String(payload.message || "").trim(),
        };
        break;

      default:
        return NextResponse.json(
          { ok: false, error: "Unsupported lead type." },
          { status: 400 }
        );
    }

    const { error } = await supabase.from(tableName).insert(record);

    if (error) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 422 }
      );
    }

    return NextResponse.json({
      ok: true,
      persisted: "supabase",
      referenceId,
      message: "Saved directly to Prince Motors Concierge CRM.",
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error ? err.message : "Unable to process submission.",
      },
      { status: 500 }
    );
  }
}
