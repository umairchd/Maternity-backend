import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { Card, CardHeader } from "@/components/Card";
import { RHFForm, RHFInput, RHFTextarea } from "@/components/form";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/hooks/use-toast";
import { useApiErrorHandler } from "@/hooks/useApiErrorHandler";
import { formatDate } from "@/lib/format";
import type { SupportContact } from "@shared/validators/content";
import {
  updateLegalDocSchema,
  updateSupportSchema,
  type AdminLegalDoc,
  type UpdateLegalDocInput,
  type UpdateSupportInput,
} from "@shared/validators/settings";
import { useSaveLegalDoc, useSaveSupport, useSettings } from "./api/settings";

function LegalDocForm({ doc }: { doc: AdminLegalDoc }) {
  const { t } = useTranslation();
  const save = useSaveLegalDoc();
  const handleApiError = useApiErrorHandler();
  const form = useForm<UpdateLegalDocInput>({
    resolver: zodResolver(updateLegalDocSchema),
    defaultValues: { title: doc.title, body: doc.body },
  });
  const onSubmit = async (input: UpdateLegalDocInput) => {
    try {
      await save.mutateAsync({ id: doc.id, input });
      form.reset(input);
      toast({ title: t("settings.docSaved", { title: input.title }) });
    } catch (error) {
      handleApiError(error, {
        setError: form.setError,
        fields: ["title", "body"],
      });
    }
  };
  return (
    <Card>
      <RHFForm
        form={form}
        onSubmit={onSubmit}
        className="flex flex-col gap-3.5"
      >
        <RHFInput name="title" label={t("settings.docTitle")} />
        <RHFTextarea
          name="body"
          label={t("settings.docBody")}
          hint={t("settings.docBodyHint")}
          rows={16}
          inputClassName="font-[inherit]"
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-[13px] text-muted">
            {t("settings.lastUpdated", { date: formatDate(doc.updatedAt) })}
          </span>
          <Button
            type="submit"
            size="sm"
            loading={save.isPending}
            disabled={!form.formState.isDirty}
          >
            {t("common.save")}
          </Button>
        </div>
      </RHFForm>
    </Card>
  );
}

function SupportForm({ support }: { support: SupportContact }) {
  const { t } = useTranslation();
  const save = useSaveSupport();
  const handleApiError = useApiErrorHandler();
  const form = useForm<UpdateSupportInput>({
    resolver: zodResolver(updateSupportSchema),
    defaultValues: { email: support.email, phone: support.phone ?? "" },
  });
  const onSubmit = async (input: UpdateSupportInput) => {
    try {
      const saved = await save.mutateAsync(input);
      form.reset({ email: saved.email, phone: saved.phone ?? "" });
      toast({ title: t("settings.supportSaved") });
    } catch (error) {
      handleApiError(error, {
        setError: form.setError,
        fields: ["email", "phone"],
      });
    }
  };
  return (
    <Card>
      <CardHeader title={t("settings.supportTitle")} />
      <p className="-mt-1 mb-4 text-sm text-muted">
        {t("settings.supportBody")}
      </p>
      <RHFForm
        form={form}
        onSubmit={onSubmit}
        className="grid gap-3.5 sm:grid-cols-2"
      >
        <RHFInput
          name="email"
          type="email"
          label={t("settings.supportEmail")}
        />
        <RHFInput
          name="phone"
          type="tel"
          label={t("settings.supportPhone")}
          hint={t("settings.optional")}
        />
        <div className="sm:col-span-2">
          <Button
            type="submit"
            size="sm"
            loading={save.isPending}
            disabled={!form.formState.isDirty}
          >
            {t("common.save")}
          </Button>
        </div>
      </RHFForm>
    </Card>
  );
}

export default function Settings() {
  const { t } = useTranslation();
  const { data, isLoading } = useSettings();
  return (
    <>
      <PageHeader
        title={t("settings.title")}
        subtitle={t("settings.subtitle")}
      />
      {isLoading || !data ? (
        <Skeleton className="h-96 rounded-card bg-paper/70" />
      ) : (
        <Tabs defaultValue={data.legal[0]?.id ?? "support"}>
          <TabsList>
            {data.legal.map((doc) => (
              <TabsTrigger key={doc.id} value={doc.id}>
                {t(`settings.docs.${doc.id}`)}
              </TabsTrigger>
            ))}
            <TabsTrigger value="support">
              {t("settings.supportTab")}
            </TabsTrigger>
          </TabsList>
          {data.legal.map((doc) => (
            <TabsContent key={doc.id} value={doc.id}>
              <LegalDocForm doc={doc} />
            </TabsContent>
          ))}
          <TabsContent value="support">
            <SupportForm support={data.support} />
          </TabsContent>
        </Tabs>
      )}
    </>
  );
}
