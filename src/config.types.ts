/**
 * The shape of `UIReloadConfigProvider`'s `defaults`: one optional, partial props object per
 * component. Type-only, so it costs nothing at runtime.
 */

import type { AccordionProps } from "./components/accordion";
import type { AlertProps } from "./components/alert";
import type { AvatarProps } from "./components/avatar";
import type { ButtonProps } from "./components/button";
import type { CalendarProps } from "./components/calendar";
import type { CheckboxProps } from "./components/checkbox";
import type { ChipProps } from "./components/chip";
import type { ComboboxProps } from "./components/combobox";
import type { DateFieldProps } from "./components/date-field";
import type { DialogProps } from "./components/dialog";
import type { DividerProps } from "./components/divider";
import type { DrawerProps } from "./components/drawer";
import type { FormFieldProps } from "./components/form-field";
import type { HelperTextProps } from "./components/form-field";
import type { LabelProps } from "./components/form-field";
import type { IconProps } from "./components/icon";
import type { IconButtonProps } from "./components/icon-button";
import type { LinkProps } from "./components/link";
import type { LoaderProps } from "./components/loader";
import type { MenuProps } from "./components/menu";
import type { MonthPickerProps } from "./components/month-picker";
import type { NavbarProps } from "./components/navbar";
import type { PaginationProps } from "./components/pagination";
import type { PopoverProps } from "./components/popover";
import type { RadioGroupProps } from "./components/radio-group";
import type { SelectProps } from "./components/select";
import type { SkeletonProps } from "./components/skeleton";
import type { SliderProps } from "./components/slider";
import type { SnackbarProps } from "./components/snackbar";
import type { SpinnerProps } from "./components/spinner";
import type { StepperProps } from "./components/stepper";
import type { SwitchProps } from "./components/switch";
import type { TabBarProps } from "./components/tab-bar";
import type { TextProps } from "./components/text";
import type { TextboxProps } from "./components/textbox";
import type { TileProps } from "./components/tile";
import type { ToggleButtonProps } from "./components/toggle-button";
import type { ToggleButtonGroupProps } from "./components/toggle-button-group";
import type { TooltipProps } from "./components/tooltip";

export interface ComponentDefaults {
  Accordion?: Partial<AccordionProps> | undefined;
  Alert?: Partial<AlertProps> | undefined;
  Avatar?: Partial<AvatarProps> | undefined;
  Button?: Partial<ButtonProps> | undefined;
  Calendar?: Partial<CalendarProps> | undefined;
  Checkbox?: Partial<CheckboxProps> | undefined;
  Chip?: Partial<ChipProps> | undefined;
  Combobox?: Partial<ComboboxProps> | undefined;
  DateField?: Partial<DateFieldProps> | undefined;
  Dialog?: Partial<DialogProps> | undefined;
  Divider?: Partial<DividerProps> | undefined;
  Drawer?: Partial<DrawerProps> | undefined;
  FormField?: Partial<FormFieldProps> | undefined;
  HelperText?: Partial<HelperTextProps> | undefined;
  Label?: Partial<LabelProps> | undefined;
  Icon?: Partial<IconProps> | undefined;
  IconButton?: Partial<IconButtonProps> | undefined;
  Link?: Partial<LinkProps> | undefined;
  Loader?: Partial<LoaderProps> | undefined;
  Menu?: Partial<MenuProps> | undefined;
  MonthPicker?: Partial<MonthPickerProps> | undefined;
  Navbar?: Partial<NavbarProps> | undefined;
  Pagination?: Partial<PaginationProps> | undefined;
  Popover?: Partial<PopoverProps> | undefined;
  RadioGroup?: Partial<RadioGroupProps> | undefined;
  Select?: Partial<SelectProps> | undefined;
  Skeleton?: Partial<SkeletonProps> | undefined;
  Slider?: Partial<SliderProps> | undefined;
  Snackbar?: Partial<SnackbarProps> | undefined;
  Spinner?: Partial<SpinnerProps> | undefined;
  Stepper?: Partial<StepperProps> | undefined;
  Switch?: Partial<SwitchProps> | undefined;
  TabBar?: Partial<TabBarProps> | undefined;
  Text?: Partial<TextProps> | undefined;
  Textbox?: Partial<TextboxProps> | undefined;
  Tile?: Partial<TileProps> | undefined;
  ToggleButton?: Partial<ToggleButtonProps> | undefined;
  ToggleButtonGroup?: Partial<ToggleButtonGroupProps> | undefined;
  Tooltip?: Partial<TooltipProps> | undefined;
}
