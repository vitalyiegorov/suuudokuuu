import { CatalogueScreen } from "../catalogue/screen/catalogue.screen.tsx";
import { PageHead } from "../chrome/component/page-head.component.tsx";
import { Page } from "../chrome/component/page.component.tsx";

export default function CataloguePage() {
  return (
    <Page>
      <PageHead isNoIndex />

      <CatalogueScreen />
    </Page>
  );
}
