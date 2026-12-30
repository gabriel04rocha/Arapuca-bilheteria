"use client";

import { Input } from "@/components/ui/input";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { useForm, SubmitHandler, Controller } from "react-hook-form";
import { useEffect, useState } from "react";
import {
  Select,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectContent,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import axios from "axios";
import { authClient } from "@/src/lib/auth-client";

type SpecialTypeInputs = {
  name: string;
  slug: string;
  description: string;
  discount: number;
};

type VoucherTicketInput = {
  specialTypeSelected: string;
  voucherQuantity: number;
};

export default function AdminPanel() {
  const [checked, setChecked] = useState(false);
  const [specialTicketList, setSpecialTicketList] = useState<
    SpecialTypeInputs[]
  >([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SpecialTypeInputs>();

  const {
    control: voucherControl,
    handleSubmit: voucherHandleSubmit,
    formState: { errors: voucherErrors },
  } = useForm<VoucherTicketInput>();

  const specialTypesOnSubmit: SubmitHandler<SpecialTypeInputs> = async (
    data,
  ) => {
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/create-special-ticket`,
        {
          name: data.name,
          slug: data.slug,
          description: data.description,
          discount: data.discount,
        },
        {
          withCredentials: true,
        },
      );
      console.log(response);
    } catch (error) {}
  };

  const voucherTicketOnSubmit: SubmitHandler<VoucherTicketInput> = async (
    data,
  ) => {
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/create-vouchers`,
        {
          selected: data.specialTypeSelected,
          voucherQuantity: data.voucherQuantity,
        },
        { withCredentials: true },
      );
    } catch (error) {}
  };

  useEffect(() => {
    const checkAuth = async () => {
      const userSession = await authClient.getSession();

      if (!userSession || userSession.data?.user.role !== "admin") {
        window.location.replace("/");
        return;
      }
      return userSession;
    };

    async function getSpecialTicketTypes() {
      checkAuth();

      try {
        const data = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/all-special-ticket-types`,
          { withCredentials: true },
        );

        setSpecialTicketList(data.data);
      } catch (error) {
        console.log(error);
      }
    }

    getSpecialTicketTypes();
  }, []);

  return (
    <div className="p-5">
      <div>
        <h1 className="text-[200%]">
          Cadastrar novo tipo de ingresso especial
        </h1>
        <div>
          <form onSubmit={handleSubmit(specialTypesOnSubmit)}>
            <Field>
              <FieldLabel>Nome</FieldLabel>
              <Input
                type="text"
                {...register("name", {
                  required: "Este campo é necessário.",
                })}
              />
            </Field>
            <Field>
              <FieldLabel>Slug</FieldLabel>
              <Input
                type="text"
                {...register("slug", {
                  required: "Este campo é necessário.",
                })}
              />
            </Field>
            <Field>
              <FieldLabel>Descrição</FieldLabel>
              <Input
                type="text"
                {...register("description", {
                  required: "Este campo é necessário.",
                })}
              />
            </Field>
            <Field>
              <FieldLabel>Este tipo de ingresso terá desconto?</FieldLabel>
              <Input
                type="checkbox"
                onChange={(data) => setChecked(data.target.checked)}
              />
              {checked && (
                <>
                  <FieldLabel>Desconto</FieldLabel>
                  <Input
                    type="number"
                    max="100"
                    {...register("discount", {
                      required: "Este campo é necessário.",
                    })}
                  />
                </>
              )}
            </Field>
            <Button type="submit">Enviar</Button>
          </form>
        </div>
        <div>
          <form onSubmit={voucherHandleSubmit(voucherTicketOnSubmit)}>
            <Controller
              name="specialTypeSelected"
              control={voucherControl}
              rules={{
                required: true,
              }}
              render={({ field, fieldState }) => (
                <Field
                  className="flex flex-col gap-1"
                  data-invalid={fieldState.invalid}
                >
                  <FieldLabel className="text-[16px]">
                    Selecione o tipo de ingresso para gerar uma cortesia
                  </FieldLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="admin" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {specialTicketList.map((item) => {
                          return (
                            <SelectItem key={item.slug} value={item.slug}>
                              {item.name}
                            </SelectItem>
                          );
                        })}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              name="voucherQuantity"
              control={voucherControl}
              rules={{
                required: true,
              }}
              render={({ field, fieldState }) => (
                <Field
                  className="flex flex-col gap-1"
                  data-invalid={fieldState.invalid}
                >
                  <FieldLabel className="text-[16px]">
                    Quantos vouchers você quer gerar para esse tipo de ingresso?
                  </FieldLabel>
                  <Input
                    type="number"
                    min={1}
                    name={field.name}
                    ref={field.ref}
                    onBlur={field.onBlur}
                    value={field.value ?? ""}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Button type="submit">Gerar cortesia</Button>
          </form>
        </div>
      </div>
    </div>
  );
}
