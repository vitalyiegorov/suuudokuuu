import { ScrollView } from "react-native";

import { CatalogueButtons } from "../component/catalogue-buttons.component.tsx";
import { CatalogueChoices } from "../component/catalogue-choices.component.tsx";
import { CatalogueLists } from "../component/catalogue-lists.component.tsx";
import { CatalogueNumbers } from "../component/catalogue-numbers.component.tsx";
import { CatalogueText } from "../component/catalogue-text.component.tsx";

export const CatalogueScreen = () => (
  <ScrollView>
    <CatalogueButtons />
    <CatalogueChoices />
    <CatalogueText />
    <CatalogueLists />
    <CatalogueNumbers />
  </ScrollView>
);
