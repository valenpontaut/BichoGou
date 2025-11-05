// src/screens/ExperienceDetailsScreen.tsx
import React from "react";
import { useRoute, RouteProp } from "@react-navigation/native";
import { ExperienceDetails } from "../shared/components/ExperienceDetails";

type RootStackParamList = {
  ExperienceDetails: { id: string };
};

type DetailsRoute = RouteProp<RootStackParamList, "ExperienceDetails">;

const ExperienceDetailsScreen: React.FC = () => {
  const { params } = useRoute<DetailsRoute>();
  return <ExperienceDetails id={params.id} visible={true} />;
};

export default ExperienceDetailsScreen;
