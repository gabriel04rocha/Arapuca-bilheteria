"use client";

import { Input } from "@/components/ui/input";
import { Field, FieldLabel } from "@/components/ui/field";
import { useForm, SubmitHandler } from "react-hook-form";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import axios from "axios";

type Inputs = {
  name: string;
  slug: string;
  isComplimentary: boolean;
  description: string;
  discount: number;
};

export default function AdminPanel() {
  const [checked, setChecked] = useState(false);
  const [isComplimentary, setIsComplimentary] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Inputs>();

  const onSubmit: SubmitHandler<Inputs> = (data) => {
    try {
      const response = axios.post(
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

      if (isComplimentary) {
        let complimentaryResponse;
      }
      console.log(response);
    } catch (error) {}
  };

  return (
    <div className="p-5">
      <div>
        <h1 className="text-[200%]">
          Cadastrar novo tipo de ingresso especial
        </h1>
        <div>
          <form onSubmit={handleSubmit(onSubmit)}>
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
              <FieldLabel>Este tipo de ingresso é uma cortesia?</FieldLabel>
              <Input
                type="checkbox"
                {...register("isComplimentary")}
                onChange={(data) => setIsComplimentary(data.target.checked)}
              />
            </Field>
            <Field>
              <FieldLabel>Este tipo de ingresso terá desconto?</FieldLabel>
              <Input
                type="checkbox"
                onChange={(data) => setChecked(data.target.checked)}
                disabled={isComplimentary}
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
      </div>
    </div>
  );
}
