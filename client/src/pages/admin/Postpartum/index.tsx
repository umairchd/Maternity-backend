import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { SearchField } from "@/components/SearchField";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { routes } from "@/config/routes";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { ArticleList } from "../Articles/ArticleList";
import { WarningSignsTab } from "../Lists/WarningSignsTab";

const AFTER_BIRTH_STAGES = ["mother", "baby"] as const;

export default function Postpartum() {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const tab =
    params.get("tab") === "warningSigns" ? "warningSigns" : "articles";
  const [search, setSearch] = useState("");
  const q = useDebouncedValue(search.trim(), 300);

  return (
    <>
      <PageHeader
        title={t("postpartum.title")}
        subtitle={t("postpartum.subtitle")}
        actions={
          tab === "articles" && (
            <>
              <SearchField
                value={search}
                onChange={setSearch}
                placeholder={t("articles.search")}
                className="w-full sm:w-[220px]"
              />
              <Button size="sm" asChild>
                <Link to={routes.adminArticleNew}>
                  <Plus />
                  {t("articles.new")}
                </Link>
              </Button>
            </>
          )
        }
      />
      <Tabs
        value={tab}
        onValueChange={(value) => setParams({ tab: value }, { replace: true })}
      >
        <TabsList>
          <TabsTrigger value="articles">{t("postpartum.articles")}</TabsTrigger>
          <TabsTrigger value="warningSigns">
            {t("postpartum.warningSigns")}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="articles">
          <ArticleList search={q} afterBirth />
        </TabsContent>
        <TabsContent value="warningSigns">
          <WarningSignsTab stages={AFTER_BIRTH_STAGES} />
        </TabsContent>
      </Tabs>
    </>
  );
}
