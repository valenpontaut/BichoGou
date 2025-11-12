import React from "react";
import { ExperienceDetails } from "../shared/components/ExperienceDetails";

type ExperienceDetailsScreenProps = {
  id: string;
  visible?: boolean;
  onBack?: () => void;
};

export const ExperienceDetailsScreen: React.FC<ExperienceDetailsScreenProps>  = ({
  id,
  visible = true,
  onBack,
}) => {
  return <ExperienceDetails id={id} visible={visible} onBack={onBack}/>;
};

