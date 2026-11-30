import { useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { FieldChrome, RHFForm, RHFInput } from "@/components/form";
import { FormDialog } from "@/components/FormDialog";
import { ImageUpload } from "@/components/ImageUpload";
import { toast } from "@/hooks/use-toast";
import { useApiErrorHandler } from "@/hooks/useApiErrorHandler";
import {
  doctorInputSchema,
  type AdminDoctor,
  type DoctorInput,
} from "@shared/validators/doctors";
import { useSaveDoctor } from "./api/doctors";

const FIELDS = [
  "name",
  "specialty",
  "qualification",
  "clinic",
  "address",
  "city",
  "phone",
  "timings",
  "latitude",
  "longitude",
] as const;

export function DoctorDialog({
  doctor,
  onClose,
}: {
  doctor: AdminDoctor | "new";
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const save = useSaveDoctor();
  const handleApiError = useApiErrorHandler();
  const existing = doctor === "new" ? null : doctor;
  const defaultValues = useMemo<DoctorInput>(
    () => ({
      name: existing?.name ?? "",
      specialty: existing?.specialty ?? "",
      qualification: existing?.qualification ?? "",
      clinic: existing?.clinic ?? "",
      address: existing?.address ?? "",
      city: existing?.city ?? "",
      phone: existing?.phone ?? "",
      timings: existing?.timings ?? "",
      photoUrl: existing?.photoUrl ?? null,
      latitude: existing?.latitude ?? null,
      longitude: existing?.longitude ?? null,
    }),
    [existing]
  );
  const form = useForm<DoctorInput>({
    resolver: zodResolver(doctorInputSchema),
    defaultValues,
  });

  const onSubmit = async (input: DoctorInput) => {
    try {
      await save.mutateAsync({ id: existing?.id, input });
      toast({ title: t(existing ? "doctors.saved" : "doctors.added") });
      onClose();
    } catch (error) {
      handleApiError(error, { setError: form.setError, fields: FIELDS });
    }
  };

  return (
    <FormDialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={t(existing ? "doctors.edit" : "doctors.add")}
      formId="doctor-form"
      busy={save.isPending}
      className="max-w-2xl"
    >
      <RHFForm
        id="doctor-form"
        form={form}
        onSubmit={onSubmit}
        className="flex flex-col gap-3.5 pb-2"
      >
        <Controller
          control={form.control}
          name="photoUrl"
          render={({ field }) => (
            <FieldChrome
              htmlFor="doctor-photo"
              label={t("doctors.photo")}
              errorId="doctor-photo-error"
            >
              <ImageUpload
                value={field.value}
                onChange={field.onChange}
                folder="doctors"
                alt=""
                round
              />
            </FieldChrome>
          )}
        />
        <div className="grid gap-3.5 sm:grid-cols-2">
          <RHFInput name="name" label={t("doctors.name")} />
          <RHFInput name="specialty" label={t("doctors.specialty")} />
          <RHFInput name="qualification" label={t("doctors.qualification")} />
          <RHFInput name="clinic" label={t("doctors.clinic")} />
          <RHFInput name="phone" type="tel" label={t("doctors.phone")} />
          <RHFInput
            name="timings"
            label={t("doctors.timings")}
            hint={t("doctors.timingsHint")}
          />
        </div>
        <p className="mt-1 text-[13px] font-medium text-ink-2">
          {t("doctors.location")}
        </p>
        <div className="grid gap-3.5 sm:grid-cols-[2fr_1fr]">
          <RHFInput name="address" label={t("doctors.address")} />
          <RHFInput name="city" label={t("doctors.city")} />
        </div>
        <div className="grid grid-cols-2 gap-3.5">
          <RHFInput
            name="latitude"
            numeric
            label={t("doctors.latitude")}
            hint={t("doctors.coordsHint")}
          />
          <RHFInput name="longitude" numeric label={t("doctors.longitude")} />
        </div>
      </RHFForm>
    </FormDialog>
  );
}
