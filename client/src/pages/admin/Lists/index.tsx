import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { PageHeader } from "@/components/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChecklistsTab } from "./ChecklistsTab";
import { FaqsTab } from "./FaqsTab";
import { SymptomsTab } from "./SymptomsTab";
import { TipsTab } from "./TipsTab";
import { WarningSignsTab } from "./WarningSignsTab";

const TABS = [
  "faqs",
  "tips",
  "checklists",
  "symptoms",
  "warningSigns",
] as const;
type Tab = (typeof TABS)[number];

export default function Lists() {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const requested = params.get("tab");
  const tab: Tab = TABS.includes(requested as Tab)
    ? (requested as Tab)
    : "faqs";

  return (
    <>
      <PageHeader title={t("lists.title")} />
      <Tabs
        value={tab}
        onValueChange={(value) => setParams({ tab: value }, { replace: true })}
      >
        <TabsList>
          {TABS.map((value) => (
            <TabsTrigger key={value} value={value}>
              {t(`lists.tabs.${value}`)}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="faqs">
          <FaqsTab />
        </TabsContent>
        <TabsContent value="tips">
          <TipsTab />
        </TabsContent>
        <TabsContent value="checklists">
          <ChecklistsTab />
        </TabsContent>
        <TabsContent value="symptoms">
          <SymptomsTab />
        </TabsContent>
        <TabsContent value="warningSigns">
          <WarningSignsTab stages={["pregnancy"]} />
        </TabsContent>
      </Tabs>
    </>
  );
}
