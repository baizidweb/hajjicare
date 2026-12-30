import Button from "@/components/ui/button/Button";
import Field from "@/components/ui/form/Field";
import Input from "@/components/ui/form/Input";

export default function page() {
  return (
    <div className="store-container h-[50vh]">
      <Button size="sm">Add to cart</Button>
      <Button>Add to cart</Button>
      <Button size="lg">Add to cart</Button>
      <Button variant="secondary">Add to cart</Button>
      <Button variant="outline">Add to cart</Button>
      <Button variant="danger">Add to cart</Button>

      {/* =========== form */}

      <Field>

        <Input label='First Name'/>


      </Field>


    </div>
  );
}
