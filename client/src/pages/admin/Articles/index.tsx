import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { FolderTree, Plus } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { SearchField } from "@/components/SearchField";
import { Button } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { ArticleList } from "./ArticleList";
import { CategoriesDialog } from "./CategoriesDialog";

export default function Articles() {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const q = useDebouncedValue(search.trim(), 300);

  return (
    <>
      <PageHeader
        title={t("articles.title")}
        actions={
          <>
            <SearchField
              value={search}
              onChange={setSearch}
              placeholder={t("articles.search")}
              className="w-full sm:w-[220px]"
            />
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setCategoriesOpen(true)}
            >
              <FolderTree />
              {t("articles.categories")}
            </Button>
            <Button size="sm" asChild>
              <Link to={routes.adminArticleNew}>
                <Plus />
                {t("articles.new")}
              </Link>
            </Button>
          </>
        }
      />
      <ArticleList search={q} />
      <CategoriesDialog
        open={categoriesOpen}
        onOpenChange={setCategoriesOpen}
      />
    </>
  );
}
